import { setTimeout } from 'node:timers/promises';
import { getLogger } from '../logger';
import { Logger } from 'pino';
import { ensureError } from '../utils';
import { getKnex, type AppKnex } from './knex';
import type { VersionRow } from './types';

export type UpgradeManagerConfig = {
	version_table_suffix?: string;
};

export type SchemaInitCallback = (db: AppKnex) => Promise<void>;
export type SchemaUpgradeCallback = (db: AppKnex, fromVersion: number) => Promise<void>;

export class UpgradeManager {
	private version_table: string;
	private knex: AppKnex;
	private logger: Logger;
	private _default_version_table = '_version';

	constructor(opts?: UpgradeManagerConfig) {
		this.version_table = this._default_version_table + (opts?.version_table_suffix || '');
		this.logger = getLogger().child({ component: 'mysql-migrator' });
		this.knex = getKnex();
	}

	private versionTable() {
		return this.knex<VersionRow>('_version');
	}

	private async loadCurrentVersion(targetVersion: number) {
		try {
			const result = await this.getCurrentVersion(targetVersion);
			if (result === false) {
				return -999;
			}
			if (result === true) {
				this.logger.info('Check db: same version %s', targetVersion);
				return true;
			}
			return result;
		} catch (e) {
			const error = ensureError(e);
			this.logger.error(`Failed to read current version: ${error.message}`);
			throw e;
		}
	}

	private async createDb() {
		try {
			return await this.createVersionTable();
		} catch (e: unknown) {
			const err = e as { code?: string; message?: string };
			if (err.code === '23505') {
				await setTimeout(2000);
				return -1;
			}
			this.logger.error(`Unable to create ${this.version_table} table: [${err.code}] ${err.message}`);
			throw e;
		}
	}

	private async _checkDb(
		currentVersion: number,
		targetVersion: number,
		onSchemaInit: SchemaInitCallback,
		onSchemaUpgrade: SchemaUpgradeCallback,
	) {
		if (currentVersion === 0) {
			await this.initDb(targetVersion, onSchemaInit);
			this.logger.info('Db created');
			return true;
		}
		if (targetVersion === currentVersion) {
			return true;
		}
		if (targetVersion > currentVersion) {
			await this.knex.transaction(async (trx) => {
				await onSchemaUpgrade(trx as AppKnex, currentVersion);
				await trx<VersionRow>('_version').update({ value: targetVersion });
			});
			this.logger.info('Db updated to %s', targetVersion);
			return true;
		}
		return true;
	}

	private async getCurrentVersion(targetVersion: number): Promise<false | true | number> {
		try {
			const row = await this.versionTable().first();
			if (!row) {
				return false;
			}
			this.logger.debug('Versions: %s vs %s', row.value, targetVersion);
			if (row.value === targetVersion) {
				return true;
			}
			return row.value;
		} catch (e: unknown) {
			const err = e as { code?: string; message?: string };
			if (err.code === 'ER_NO_SUCH_TABLE') {
				return false;
			}
			this.logger.error({ err }, 'Ooops: %s', err.message);
			throw e;
		}
	}

	private async createVersionTable() {
		await this.knex.raw(
			`create table ${this.version_table} (value INTEGER PRIMARY KEY)`,
		);
		await this.versionTable().insert({ value: -1 });
		await this.versionTable().first();
		return 0;
	}

	private async setVersion(targetVersion: number) {
		await this.versionTable().update({ value: targetVersion });
	}

	private async initDb(targetVersion: number, onInit: SchemaInitCallback) {
		await this.knex.transaction(async (trx) => {
			await onInit(trx as AppKnex);
			await trx<VersionRow>('_version').update({ value: targetVersion });
		});
	}

	async checkDb(
		targetVersion: number,
		onSchemaInit: SchemaInitCallback,
		onSchemaUpgrade: SchemaUpgradeCallback,
	) {
		let currentVersion = await this.loadCurrentVersion(targetVersion);
		if (currentVersion === true) {
			return true;
		}
		this.logger.info('Check db: currentVersion %s targetVersion %s', currentVersion, targetVersion);

		if (currentVersion === -999) {
			currentVersion = await this.createDb();
			if (currentVersion < 0) {
				await this.checkDb(targetVersion, onSchemaInit, onSchemaUpgrade);
				return;
			}
		} else if (currentVersion < 0) {
			this.logger.error('Db in initialization, exiting ');
			throw new Error('Db in initialization, do not proceed');
		}
		return this._checkDb(currentVersion, targetVersion, onSchemaInit, onSchemaUpgrade);
	}
}
