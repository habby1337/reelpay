
import { DbClient } from './dbClient';
import { getLogger } from '../logger';
import { ensureError } from '../utils';
import type { Request, Response, NextFunction } from 'express';

const MONITOR_ORPHAN_DB_CONN_MINUTES = 2 * 60 * 1000;

export const dbClientMiddleware = async (req: Request & { keepDbConn: boolean, dbClient: DbClient }, res: Response, next: NextFunction) => {
	const { method } = req;

	if (method !== 'HEAD') {
		try {
			const client = new DbClient();
			await client.open();
			let dbConnWatcher: string | number | NodeJS.Timeout | undefined;
			if (process.env.MONITOR_ORPHAN_DB_CONN) {
				dbConnWatcher = setTimeout(() => {
					getLogger().warn({
						component: 'db-client-middleware',
						message: 'Orphan DB connection detected',
					});
					client
						.close()
						.catch((e) =>
							getLogger().error({
								component: 'db-client-middleware',
								message: 'Error closing DB connection',
								error: ensureError(e).stack,
							}),
						);
				}, MONITOR_ORPHAN_DB_CONN_MINUTES);
			}
			req.keepDbConn = false;
			req.dbClient = client;
			res.on('close', () => {
				client
					.close()
					.catch((e) =>
						getLogger().error({
							component: 'db-client-middleware',
							message: 'Error closing DB connection',
							error: ensureError(e).stack,
						}),
					)
					.finally(() => dbConnWatcher && clearTimeout(dbConnWatcher));
			});
		} catch (err) {
			getLogger().error({
				component: 'db-client-middleware',
				message: 'Error opening DB connection',
				error: ensureError(err).stack,
			});
			res.status(500).json({ error: 'A problem occurred please try again later' });
			return;
		}
	}
  next();
};
