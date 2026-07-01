import sdk from './instrumentation';
import { app } from './app';
import { migrate } from './migration/runMigration';
import { ensureError, getLogger } from '@habby1337/common';
import { Span, trace } from '@opentelemetry/api';

const logger = getLogger().child({ module: 'edge-api' });

async function startServer() {
	const tracer = trace.getTracer('edge-api');
	await tracer.startActiveSpan('startServer', async (span: Span) => {
		try {
			await migrate(logger);
			app.listen(3000, () => {
				logger.info('Api server has started');
			});
		} catch (err) {
			const e = ensureError(err);
			logger.error('Failed to migrate db, shutting down');
			logger.error(e.stack);
			span.recordException(e);
			span.end();
			await sdk.shutdown();
			process.exit(1);
		}
		span.end();
	});
}

startServer();
