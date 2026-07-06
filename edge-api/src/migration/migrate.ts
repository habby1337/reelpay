import { getLogger, type AppKnex } from '@habby1337/common';

export const CURRENT_SCHEMA_VERSION = 2;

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
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  CONSTRAINT unique_email UNIQUE (email)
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
  role_id VARCHAR(36) NOT NULL,
  PRIMARY KEY (user_id, role_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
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
    //primary key for user_roles
    await db.schema.alterTable('user_roles', (table) => {
      table.primary(['user_id', 'role_id']);
      table.foreign('user_id').references('users.id').onDelete('CASCADE')
      table.foreign('role_id').references('roles.id').onDelete('CASCADE')
    })
    await db.schema.alterTable('users', (table) => {
      table.unique('email')
    })
	}
};
