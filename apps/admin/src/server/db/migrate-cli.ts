import { loadConfig } from '../env';
import { createDatabase } from './client';
import { migrateDatabase } from './migrate';

const config = loadConfig();
const database = createDatabase(config.databasePath);

try {
	migrateDatabase(database.db, config.migrationsDir);
	console.log(`Applied migrations to ${config.databasePath}`);
} finally {
	database.close();
}
