import { defineConfig } from 'drizzle-kit';

try {
	process.loadEnvFile();
} catch {
	// .env is optional.
}

export default defineConfig({
	dialect: 'sqlite',
	schema: './src/server/db/schema.ts',
	out: './drizzle',
	dbCredentials: {
		url: process.env.DATABASE_PATH ?? './data/portfolio.db'
	},
	strict: true,
	verbose: true
});
