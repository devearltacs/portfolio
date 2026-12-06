import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

export interface DatabaseHandle {
	db: BetterSQLite3Database<typeof schema>;
	sqlite: Database.Database;
	close: () => void;
}

export function createDatabase(databasePath: string): DatabaseHandle {
	if (databasePath !== ':memory:') {
		const directory = dirname(resolve(databasePath));
		if (!existsSync(directory)) mkdirSync(directory, { recursive: true });
	}

	const sqlite = new Database(databasePath);
	sqlite.pragma('journal_mode = WAL');
	sqlite.pragma('foreign_keys = ON');
	sqlite.pragma('busy_timeout = 5000');
	sqlite.pragma('synchronous = NORMAL');

	const db = drizzle(sqlite, { schema });

	return {
		db,
		sqlite,
		close: () => sqlite.close()
	};
}

export type AppDatabase = DatabaseHandle['db'];
