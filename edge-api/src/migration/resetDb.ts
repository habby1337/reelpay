import path from 'path';
import { config } from 'dotenv';
import { destroyKnex, getKnex, getLogger, initKnex } from '@habby1337/common';
import { migrate } from './runMigration';

config({ path: path.resolve(__dirname, '../../../.env') });
config({ path: path.resolve(__dirname, '../../.env') });

const TABLES = [
	'user_roles',
	'jobs',
	'entitlements',
	'films',
	'raw_files',
	'users',
	'roles',
	'_version',
] as const;

export async function resetDb(): Promise<void> {
	const logger = getLogger().child({ module: 'edge-api' });

	initKnex(process.env);
	const db = getKnex();

	logger.info('dropping tables');
	await db.raw('SET FOREIGN_KEY_CHECKS = 0');
	for (const table of TABLES) {
		await db.schema.dropTableIfExists(table);
	}
	await db.raw('SET FOREIGN_KEY_CHECKS = 1');
	await destroyKnex();

	await migrate(logger);
	await destroyKnex();

	logger.info('db reset complete');
}
