import mysql, {
  type Connection,
  type ConnectionOptions,
  type ExecuteValues,
  type FieldPacket,
  type QueryResult,
  type ResultSetHeader,
  type RowDataPacket,
} from 'mysql2/promise';
import { checkDbEnvShared } from '../shared';
import { getDateAsUTCMysqlString } from '../utils';
import { getLogger } from '../logger';
import { USE_READ_COMMITTED_ISOLATION } from './dbConf';
import { Logger } from 'pino';

type PlaceHolder = ExecuteValues;

type RunResult = {
  rows: QueryResult;
  cols: FieldPacket[];
};

type DbConnection = Connection & {
  run: (sql: string, phs?: PlaceHolder[]) => Promise<RunResult>;
};

export class DbClient {
  static dbOptions: ConnectionOptions | undefined;

  client: DbConnection | null;
  driver: string;
  logger: Logger;

  constructor() {
    this.client = null;
    this.driver = 'mysql';
    this.logger = getLogger().child({ component: 'dbclient' });
  }

  async open() {
    this.client = await DbClient.getDBClient();
  }

  async close() {
    if (this.client) {
      return DbClient.closeDBClient(this.client);
    }
  }

  async startTransaction() {
    if (USE_READ_COMMITTED_ISOLATION) {
      await this.client!.execute("SET SESSION tx_isolation='read-committed'");
    }
    await this.client!.execute('SET AUTOCOMMIT=0');
  }

  async commit() {
    await this.client!.execute('COMMIT');
    await this.client!.execute('SET AUTOCOMMIT=1');
  }

  async rollback() {
    await this.client!.execute('ROLLBACK');
    await this.client!.execute('SET AUTOCOMMIT=1');
  }

  async run(sql: string, phs?: PlaceHolder[]) {
    return this.client!.run(sql, phs);
  }

  async all(sql: string, phs?: PlaceHolder[]) {
    const res = await this.client!.run(sql, phs);
    return res.rows as RowDataPacket[];
  }

  async get(sql: string, phs?: PlaceHolder[]) {
    const res = await this.client!.run(sql, phs);
    const rows = res.rows as RowDataPacket[];
    if (rows.length > 1) {
      throw new Error('get returned more than one row');
    }
    return rows[0];
  }

  async insert(sql: string, phs?: PlaceHolder[]) {
    const res = await this.client!.run(sql, phs);
    const rows = res.rows as ResultSetHeader;
    return rows.insertId || rows.affectedRows;
  }

  async update(sql: string, phs?: PlaceHolder[]) {
    const res = await this.client!.run(sql, phs);
    return (res.rows as ResultSetHeader).affectedRows;
  }

  async delete(sql: string, phs?: PlaceHolder[]) {
    const res = await this.client!.run(sql, phs);
    return (res.rows as ResultSetHeader).affectedRows;
  }

  static async getDBClient(): Promise<DbConnection> {
    if (!DbClient.dbOptions) {
      throw new Error('db connection options empty. Have you called checkDbEnv()?');
    }
    const client = (await mysql.createConnection(DbClient.dbOptions)) as DbConnection;

    const doRun = async (sql: string, phs?: PlaceHolder[]) => {
      if (Array.isArray(phs)) {
        phs.forEach((ph, i) => {
          if (ph instanceof Date) {
            getLogger().warn(`Placeholder is Date in ${sql}`);
            phs[i] = getDateAsUTCMysqlString(ph);
          }
        });
      }
      const [rows, cols] = await client.execute(sql, phs as ExecuteValues);
      return { rows, cols };
    };

    client.run = async function (sql: string, phs?: PlaceHolder[]) {
      sql = sql ? sql.replace(/\$[0-9]{1,2}/gm, '?') : sql;
      return doRun(sql, phs);
    };

    return client;
  }

  static closeDBClient(client: DbConnection) {
    return client.end();
  }

  static async execDBQuery(sql: string, phs?: PlaceHolder[]) {
    const client = await DbClient.getDBClient();
    let res: RunResult | undefined;
    let err: unknown;
    try {
      res = await client.run(sql, phs);
    } catch (e) {
      err = e;
    } finally {
      await DbClient.closeDBClient(client);
    }
    if (err) {
      throw err;
    }
    return res;
  }

  static checkDbEnv(environment: NodeJS.ProcessEnv) {
    DbClient.dbOptions = checkDbEnvShared(environment);
    return DbClient.dbOptions;
  }
}

export const checkDbEnv = DbClient.checkDbEnv;
export const execDBQuery = DbClient.execDBQuery;
export const getDBClient = DbClient.getDBClient;
export const closeDBClient = DbClient.closeDBClient;
