"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.onSchemaUpgrade = exports.onSchemaInit = exports.CURRENT_SCHEMA_VERSION = void 0;
const common_1 = require("@habby1337/common");
exports.CURRENT_SCHEMA_VERSION = 1;
const CREATE_TABLE_FILMS = `
  CREATE TABLE IF NOT EXISTS films (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  short_description TEXT NOT NULL,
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
  username VARCHAR(255) NOT NULL,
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
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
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
const onSchemaInit = async function onSchemaInit(dbClient) {
    await dbClient.run(CREATE_TABLE_FILMS);
    await dbClient.run(CREATE_TABLE_USERS);
    await dbClient.run(CREATE_TABLE_ENTITLEMENTS);
    await dbClient.run(CREATE_TABLE_ROLES);
    await dbClient.run(CREATE_TABLE_USER_ROLES);
    await dbClient.run(CREATE_TABLE_JOBS);
};
exports.onSchemaInit = onSchemaInit;
const onSchemaUpgrade = async function onSchemaUpgrade(dbClient, fromVersion) {
    (0, common_1.getLogger)().info(`updating db schema version`);
    if (fromVersion < 2) {
        console.log('imma do something one day, for now im just a placeholder ');
    }
};
exports.onSchemaUpgrade = onSchemaUpgrade;
