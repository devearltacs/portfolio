import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import type { ScryptOptions } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback) as (
	password: string | Buffer,
	salt: string | Buffer,
	keylen: number,
	options: ScryptOptions
) => Promise<Buffer>;

const ALGORITHM = 'scrypt';
const COST = 1 << 17;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const MAX_MEMORY = 256 * 1024 * 1024;

export async function hashPassword(password: string): Promise<string> {
	const salt = randomBytes(SALT_LENGTH);
	const key = await scrypt(password, salt, KEY_LENGTH, {
		N: COST,
		r: BLOCK_SIZE,
		p: PARALLELIZATION,
		maxmem: MAX_MEMORY
	});

	return [
		ALGORITHM,
		COST,
		BLOCK_SIZE,
		PARALLELIZATION,
		salt.toString('base64'),
		key.toString('base64')
	].join('$');
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const parts = stored.split('$');
	if (parts.length !== 6 || parts[0] !== ALGORITHM) return false;

	const cost = Number(parts[1]);
	const blockSize = Number(parts[2]);
	const parallelization = Number(parts[3]);

	if (
		!Number.isInteger(cost) ||
		cost < 1024 ||
		cost > 1 << 20 ||
		(cost & (cost - 1)) !== 0 ||
		!Number.isInteger(blockSize) ||
		blockSize < 1 ||
		blockSize > 16 ||
		!Number.isInteger(parallelization) ||
		parallelization < 1 ||
		parallelization > 4
	) {
		return false;
	}

	const salt = Buffer.from(parts[4] ?? '', 'base64');
	const expected = Buffer.from(parts[5] ?? '', 'base64');

	if (salt.length < 8 || expected.length < 32 || expected.length > 128) return false;

	try {
		const actual = await scrypt(password, salt, expected.length, {
			N: cost,
			r: blockSize,
			p: parallelization,
			maxmem: MAX_MEMORY
		});

		return actual.length === expected.length && timingSafeEqual(actual, expected);
	} catch {
		return false;
	}
}
