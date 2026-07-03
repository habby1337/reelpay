import { DbClient, getLogger } from "@habby1337/common";
import { v7 as uuidv7 } from 'uuid';

export const CURRENT_SCHEMA_VERSION = 5;

const CREATE_TABLE_FILMS = `
  CREATE TABLE IF NOT EXISTS films (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  year INT NOT NULL,
  duration_minutes INT NOT NULL,
  tags TEXT NOT NULL,
  price_usd DECIMAL(10, 2) NOT NULL,
  poster_url VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_USERS = `
  CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(255) NOT NULL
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
  name VARCHAR(255) NOT NULL,
  status ENUM('pending', 'running', 'completed', 'failed') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  created_by VARCHAR(36) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_TABLE_RAW_FILES = `
  CREATE TABLE IF NOT EXISTS raw_files (
  id VARCHAR(36) PRIMARY KEY,
  s3_key VARCHAR(255) NOT NULL,
  data JSON DEFAULT '{}',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

export const onSchemaInit = async function onSchemaInit(dbClient: DbClient): Promise<void> {
  await dbClient.run(CREATE_TABLE_FILMS);
  await dbClient.run(CREATE_TABLE_USERS);
  await dbClient.run(CREATE_TABLE_ENTITLEMENTS);
  await dbClient.run(CREATE_TABLE_ROLES);
  await dbClient.run(CREATE_TABLE_USER_ROLES);
  await dbClient.run(CREATE_TABLE_JOBS);
  await dbClient.run(CREATE_TABLE_RAW_FILES);
}

export const onSchemaUpgrade = async function onSchemaUpgrade(dbClient: DbClient, fromVersion: number): Promise<void> {
  getLogger().info(`updating db schema version`)

  if (fromVersion < 2) {
    await dbClient.run('INSERT INTO roles (id, name, role) VALUES (?, ?, ?)', [uuidv7(), 'admin', 'admin']);
    await dbClient.run('INSERT INTO roles (id, name, role) VALUES (?, ?, ?)', [uuidv7(), 'user', 'user']);
    await dbClient.run('INSERT INTO users (id, username) VALUES (?, ?)', [uuidv7(), 'admin']);
    await dbClient.run('INSERT INTO users (id, username) VALUES (?, ?)', [uuidv7(), 'user']);

    let result = await dbClient.get('SELECT id FROM roles WHERE name = ?', ['admin']);
    const adminRoleId = result.id;
    result =await dbClient.get('SELECT id FROM users WHERE username = ?', ['admin']);
    const adminUserId = result.id;
    await dbClient.run('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [adminUserId, adminRoleId]);

    result = await dbClient.get('SELECT id FROM roles WHERE name = ?', ['user']);
    const userRoleId = result.id;
    result = await dbClient.get('SELECT id FROM users WHERE username = ?', ['user']);
    const userUserId = result.id;
    await dbClient.run('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userUserId, userRoleId]);
  }

  if (fromVersion < 3) {
    await dbClient.run(`
      CREATE TABLE IF NOT EXISTS raw_files (
      id VARCHAR(36) PRIMARY KEY,
      film_id VARCHAR(36) NOT NULL,
      s3_key VARCHAR(255) NOT NULL,
      data JSON DEFAULT '{}',
      created_at DATETIME NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    await dbClient.run(`ALTER TABLE films ADD COLUMN IF NOT EXISTS status ENUM('pending', 'processing', 'completed', 'failed') NOT NULL DEFAULT 'pending' AFTER id`)
  }

  if (fromVersion < 4) {
    await dbClient.run(`ALTER TABLE films DROP COLUMN IF EXISTS short_description`)
  }

  if (fromVersion < 5) {
    await dbClient.run(`ALTER TABLE raw_files DROP COLUMN IF EXISTS film_id`)
    await dbClient.run(`ALTER TABLE raw_files ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP`)
  }
}