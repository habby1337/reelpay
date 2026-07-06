import { ensureError, getKnex, initKnex } from '@habby1337/common';
import type { Logger } from 'pino';

export async function seedDb(logger: Logger): Promise<void> {
	initKnex(process.env);
	const db = getKnex();

	logger.info('start db seed');

	try {
		await db.seed.run({
			directory: './seeds/db',
			loadExtensions: ['.js'],
		});
		logger.info('db seed complete');
	} catch (err) {
		logger.error('db seed failed');
		throw ensureError(err);
	}
}
