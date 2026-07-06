import { describe, it, before, after } from 'mocha';
import { MariaDBContainer, StartedMariaDBContainer } from '../testcontainers/mariadb';
import { getLogger } from '@habby1337/common';
import { cleanEnvVars, requiredEnvVars } from '../utils';
import { migrate } from '../../src/migration/runMigration';
import { CURRENT_SCHEMA_VERSION } from '../../src/migration/migrate';
import assert from 'assert';

describe('db migration', () => {
	let container: StartedMariaDBContainer;

	before(async function () {
		this.timeout(120_000);
		container = await new MariaDBContainer().start();
		process.env.DB_CONN_OPTIONS = '{"timezone": "Z"}';
		process.env.DB_NAME = container.getDatabase();
		process.env.DB_HOST = container.getHost();
		process.env.DB_PORT = container.getPort() + '';
		process.env.DB_USER = container.getUsername();
		process.env.DB_PASSWORD = container.getUserPassword();
	});

	after(async () => {
		await container.stop();
		cleanEnvVars(requiredEnvVars());
	});

	it('should create schema on fresh db', async () => {
		await migrate(getLogger());
		const res = await container.executeQuery(`SELECT value FROM reelpay._version`);
		assert.strictEqual(Number(res.split('\n')[1].trim()), CURRENT_SCHEMA_VERSION);
	});

	it('should be idempotent on already migrated db', async () => {
		await migrate(getLogger());
		const res = await container.executeQuery(`SELECT value FROM reelpay._version`);
		assert.strictEqual(Number(res.split('\n')[1].trim()), CURRENT_SCHEMA_VERSION);
	});
});
