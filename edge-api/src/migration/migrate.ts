import { getLogger, type AppKnex } from '@habby1337/common';
import { v7 as uuidv7 } from 'uuid';

export const CURRENT_SCHEMA_VERSION = 3;

const CREATE_TABLE_RAW_FILES = `
  CREATE TABLE IF NOT EXISTS raw_files (
  id VARCHAR(36) PRIMARY KEY,
  s3_key VARCHAR(255) NOT NULL,
  data JSON DEFAULT ('{}'),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_FILMS = `
  CREATE TABLE IF NOT EXISTS films (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  year INT NOT NULL,
  duration_minutes INT NOT NULL,
  tags TEXT NOT NULL,
  price_usd DECIMAL(10, 2) NOT NULL,
  poster_url VARCHAR(255) NOT NULL,
  raw_file_id VARCHAR(36) NOT NULL,
  FOREIGN KEY (raw_file_id) REFERENCES raw_files(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_USERS = `
  CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_ENTITLEMENTS = `
  CREATE TABLE IF NOT EXISTS entitlements (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  film_id VARCHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  expires_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_ROLES = `
  CREATE TABLE IF NOT EXISTS roles (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_USER_ROLES = `
  CREATE TABLE IF NOT EXISTS user_roles (
  user_id VARCHAR(36) NOT NULL,
  role_id VARCHAR(36) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_JOBS = `
  CREATE TABLE IF NOT EXISTS jobs (
  id VARCHAR(36) PRIMARY KEY,
  raw_file_id VARCHAR(36) NOT NULL,
  status ENUM('queued', 'processing', 'completed', 'failed') NOT NULL DEFAULT 'queued',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(36) NOT NULL,
  updated_by VARCHAR(36) NOT NULL,
  FOREIGN KEY (raw_file_id) REFERENCES raw_files(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

export const onSchemaInit = async function onSchemaInit(db: AppKnex): Promise<void> {
	await db.raw(CREATE_TABLE_RAW_FILES);
	await db.raw(CREATE_TABLE_FILMS);
	await db.raw(CREATE_TABLE_USERS);
	await db.raw(CREATE_TABLE_ENTITLEMENTS);
	await db.raw(CREATE_TABLE_ROLES);
	await db.raw(CREATE_TABLE_USER_ROLES);
	await db.raw(CREATE_TABLE_JOBS);
};

export const onSchemaUpgrade = async function onSchemaUpgrade(
	db: AppKnex,
	fromVersion: number,
): Promise<void> {
	getLogger().info(`updating db schema version from ${fromVersion}`);

	if (fromVersion < 2) {
		const adminRoleId = uuidv7();
		const userRoleId = uuidv7();
		const adminUserId = uuidv7();
		const userUserId = uuidv7();

		await db('roles').insert([
			{ id: adminRoleId, name: 'admin', role: 'admin' },
			{ id: userRoleId, name: 'user', role: 'user' },
		]);

		await db('users').insert([
			{ id: adminUserId, email: 'admin@example.com', password: 'admin' },
			{ id: userUserId, email: 'user@example.com', password: 'user' },
		]);

		await db('user_roles').insert([
			{ user_id: adminUserId, role_id: adminRoleId },
			{ user_id: userUserId, role_id: userRoleId },
		]);
	}

	if (fromVersion < 3) {
		await db.raw(
			'ALTER TABLE films ADD COLUMN IF NOT EXISTS raw_file_id VARCHAR(36) NOT NULL AFTER poster_url',
		);
		await db.raw(
			'ALTER TABLE films ADD FOREIGN KEY (raw_file_id) REFERENCES raw_files(id)',
		);
	}
};
