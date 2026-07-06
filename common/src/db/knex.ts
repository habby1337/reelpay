import knex from 'knex';
import { checkDbEnvShared } from '../shared';
import type { AppKnex } from './types';
import { getLogger } from '../logger';

let instance: AppKnex | undefined;

export function createKnex(env: NodeJS.ProcessEnv): AppKnex {
	const opts = checkDbEnvShared(env);
	return knex({
		client: 'mysql2',
		connection: opts as Record<string, unknown>,
		pool: { min: 0, max: 10 },
    log: getLogger() 
	});
}

export function initKnex(env: NodeJS.ProcessEnv): AppKnex {
	if (!instance) {
		instance = createKnex(env);
	}
	return instance;
}

export function getKnex(): AppKnex {
	if (!instance) {
		throw new Error('Knex not initialized. Call initKnex() first.');
	}
	return instance;
}

export async function destroyKnex(): Promise<void> {
	if (instance) {
		await instance.destroy();
		instance = undefined;
	}
}

/** @deprecated Use initKnex */
export const checkDbEnv = initKnex;

export type { AppKnex, DbConnection, RawFileMetadata } from './types';
export type { Film, RawFile, User, Role } from '../types';
