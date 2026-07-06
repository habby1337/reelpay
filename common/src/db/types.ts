import type { Knex } from 'knex';
import type { JobStatus } from '../schemas/job';
import type { RawFileMetadata } from '../schemas/film';
import type { RoleName } from '../schemas/user';

export type { JobStatus } from '../schemas/job';
export type { RawFileMetadata } from '../schemas/film';
export type { RoleName } from '../schemas/user';

export interface VersionRow {
	value: number;
}

export interface FilmsRow {
	id: string;
	title: string;
	description: string;
	year: number;
	duration_minutes: number;
	tags: string;
	price_usd: string;
	poster_url: string;
	raw_file_id: string;
}

export interface UsersRow {
	id: string;
	email: string;
	password: string;
	created_at: Date;
	updated_at: Date;
}

export interface RolesRow {
	id: string;
	name: string;
	role: RoleName;
}

export interface UserRolesRow {
	user_id: string;
	role_id: string;
}

export interface EntitlementsRow {
	id: string;
	user_id: string;
	film_id: string;
	created_at: Date;
	expires_at: Date;
}

export interface RawFilesRow {
	id: string;
	s3_key: string;
	data: RawFileMetadata | string;
	created_at: Date;
	updated_at: Date;
}

export interface JobsRow {
	id: string;
	raw_file_id: string;
	status: JobStatus;
	created_at: Date;
	updated_at: Date;
	created_by: string;
	updated_by: string;
}

declare module 'knex/types/tables' {
	interface Tables {
		_version: VersionRow;
		films: FilmsRow;
		users: UsersRow;
		roles: RolesRow;
		user_roles: UserRolesRow;
		entitlements: EntitlementsRow;
		raw_files: RawFilesRow;
		jobs: JobsRow;
	}
}

export type AppKnex = Knex;
export type DbConnection = AppKnex | Knex.Transaction;
