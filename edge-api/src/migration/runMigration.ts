import { initKnex, ensureError, UpgradeManager } from '@habby1337/common';
import { Logger } from 'pino';
import { Span, trace } from '@opentelemetry/api';
import { CURRENT_SCHEMA_VERSION, onSchemaInit, onSchemaUpgrade } from './migrate';

const DB_SCHEMA_SUFFIX = '';

export async function migrate(logger: Logger): Promise<void> {
	initKnex(process.env);
	logger.info('start db migration');

	const tracer = trace.getTracer('edge-api');
	await tracer.startActiveSpan('db migration', async (span: Span) => {
		try {
			const upgradeManager = new UpgradeManager({ version_table_suffix: DB_SCHEMA_SUFFIX });
			await upgradeManager.checkDb(CURRENT_SCHEMA_VERSION, onSchemaInit, onSchemaUpgrade);
		} catch (err) {
			logger.error('db migration failed');
			const e = ensureError(err);
			span.recordException(e);
			throw e;
		} finally {
			span.end();
		}
	});
	logger.info('end db migration');
}
