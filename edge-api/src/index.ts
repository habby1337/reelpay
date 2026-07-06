import sdk from './instrumentation';
import { app } from './app';
import { migrate } from './migration/runMigration';
import { seedDb } from './migration/runSeed';
import { destroyKnex, ensureError, getLogger, seedS3FromYaml, seedRabbitFromYaml } from '@habby1337/common';
import { Span, trace } from '@opentelemetry/api';

const logger = getLogger().child({ module: 'edge-api' });

async function startServer() {
	const tracer = trace.getTracer('edge-api');
	await tracer.startActiveSpan('startServer', async (span: Span) => {
		try {
			await migrate(logger);

			if (process.env.SEED_DB === 'true') await seedDb(logger);

			if (process.env.SEED_S3_PATH) await seedS3FromYaml(process.env.SEED_S3_PATH);

			if (process.env.SEED_RABBITMQ_PATH) await seedRabbitFromYaml(process.env.SEED_RABBITMQ_PATH)

			app.listen(3000, () => {
				logger.info('Api server has started');
			});
      
		} catch (err) {
			const e = ensureError(err);
			logger.error(e.message);
			logger.error(e.stack);
			span.recordException(e);
			span.end();
			await destroyKnex();
			await sdk.shutdown();
			process.exit(1);
		}
		span.end();
	});
}

startServer();
