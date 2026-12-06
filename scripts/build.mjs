import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const adminDir = join(root, 'apps/admin');

function run(command, args, options = {}) {
	return new Promise((resolvePromise, reject) => {
		const child = spawn(command, args, { cwd: root, stdio: 'inherit', ...options });
		child.once('error', reject);
		child.once('exit', (code, signal) => {
			if (code === 0) resolvePromise();
			else reject(new Error(`${command} ${args.join(' ')} failed (${signal ?? code}).`));
		});
	});
}

function readEnvValue(directory, key) {
	const file = join(directory, '.env');
	if (!existsSync(file)) return undefined;

	const line = readFileSync(file, 'utf8')
		.split(/\r?\n/)
		.find((entry) => entry.trim().startsWith(`${key}=`));

	if (!line) return undefined;

	return line
		.slice(line.indexOf('=') + 1)
		.trim()
		.replace(/^["']|["']$/g, '');
}

async function freePort() {
	const server = createServer();
	server.listen(0, '127.0.0.1');
	await once(server, 'listening');

	const address = server.address();
	const port = typeof address === 'object' && address ? address.port : 0;

	server.close();
	await once(server, 'close');

	if (!port) throw new Error('Unable to allocate a port for the admin server.');

	return port;
}

async function waitForHealth(url, timeoutMs = 20_000) {
	const started = Date.now();

	while (Date.now() - started < timeoutMs) {
		try {
			const response = await fetch(url);
			if (response.ok) return true;
		} catch {
			// The server is still starting up.
		}

		await new Promise((resolvePromise) => setTimeout(resolvePromise, 150));
	}

	return false;
}

async function main() {
	// Build the shared content package and the admin app first. The web app
	// needs the content package's compiled output either way.
	await run('pnpm', ['exec', 'turbo', 'run', 'build', '--filter=admin...']);

	const externalApiUrl = process.env.PUBLIC_API_URL?.trim();

	if (externalApiUrl) {
		console.log(`\nPrerendering the web app against ${externalApiUrl}.\n`);
		await run('pnpm', ['exec', 'turbo', 'run', 'build', '--filter=web...'], {
			env: { ...process.env, PUBLIC_API_URL: externalApiUrl }
		});
		return;
	}

	const configuredDatabase =
		process.env.DATABASE_PATH?.trim() || readEnvValue(adminDir, 'DATABASE_PATH');
	const databasePath = configuredDatabase
		? resolve(adminDir, configuredDatabase)
		: join(adminDir, 'data/portfolio.db');

	if (!existsSync(databasePath)) {
		console.log(
			'\nNo admin database found. Building the web app with its bundled content fallback.\n' +
				'Run the admin app once and configure your content to prerender from the API.\n'
		);
		await run('pnpm', ['exec', 'turbo', 'run', 'build', '--filter=web...']);
		return;
	}

	const port = await freePort();
	const serverEntry = join(adminDir, 'dist/server/index.js');

	const server = spawn(process.execPath, [serverEntry], {
		cwd: adminDir,
		env: { ...process.env, NODE_ENV: 'production', PORT: String(port) },
		stdio: ['ignore', 'ignore', 'inherit']
	});

	const killServer = () => {
		if (server.exitCode === null && !server.killed) server.kill('SIGTERM');
	};

	process.once('SIGINT', killServer);
	process.once('SIGTERM', killServer);

	try {
		const ready = await waitForHealth(`http://127.0.0.1:${port}/api/health`);

		if (!ready) {
			console.warn(
				'\nThe admin API did not become ready. Building the web app with its bundled content fallback.\n'
			);
		}

		await run('pnpm', ['exec', 'turbo', 'run', 'build', '--filter=web...'], {
			env: ready ? { ...process.env, PUBLIC_API_URL: `http://127.0.0.1:${port}` } : process.env
		});
	} finally {
		killServer();
		await Promise.race([
			once(server, 'exit'),
			new Promise((resolvePromise) => setTimeout(resolvePromise, 4000))
		]);
		if (server.exitCode === null) server.kill('SIGKILL');
	}
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
