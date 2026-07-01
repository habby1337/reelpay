import fs from 'fs';
import type { ConnectionOptions } from 'mysql2/promise';

const getDbPassword = function (DB_PASSWORD_FILE?: string, DB_PASSWORD?: string) {
  if (DB_PASSWORD_FILE) {
    return fs.readFileSync(DB_PASSWORD_FILE, 'utf8');
  }
  return DB_PASSWORD;
};

export const checkDbEnvShared = function (environment: NodeJS.ProcessEnv): ConnectionOptions {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_PASSWORD_FILE, DB_NAME, DB_CONN_OPTIONS } = environment;
  if (!DB_USER) {
    throw new Error('Missing required env DB_USER');
  }

  if (!DB_PASSWORD && !DB_PASSWORD_FILE) {
    throw new Error('DB_PASSWORD or DB_PASSWORD_FILE env is required');
  }

  const dbPassword = getDbPassword(DB_PASSWORD_FILE, DB_PASSWORD);
  const dbName = DB_NAME || DB_USER;
  const dbHost = DB_HOST || '127.0.0.1';
  const dbPort = Number(DB_PORT) || 3306;

  const dbOptions = {
    host: dbHost,
    port: dbPort,
    user: DB_USER,
    password: dbPassword,
    database: dbName
  };
  if (DB_CONN_OPTIONS) {
    // See https://github.com/mysqljs/mysql#connection-options for all possible options
    const customOptions = JSON.parse(DB_CONN_OPTIONS);
    Object.assign(dbOptions, customOptions);
  }
  return dbOptions;
};