"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrate = migrate;
const common_1 = require("@habby1337/common");
const api_1 = require("@opentelemetry/api");
const migrate_1 = require("./migrate");
const DB_SCHEMA_SUFFIX = '';
async function migrate(logger) {
    logger.info('start db migration');
    const tracer = api_1.trace.getTracer('edge-api');
    await tracer.startActiveSpan('db migration', async (span) => {
        try {
            const upgradeManager = new common_1.UpgradeManager({ version_table_suffix: DB_SCHEMA_SUFFIX });
            await upgradeManager.checkDb(migrate_1.CURRENT_SCHEMA_VERSION, migrate_1.onSchemaInit, migrate_1.onSchemaUpgrade);
        }
        catch (err) {
            logger.error('db migration failed');
            const e = (0, common_1.ensureError)(err);
            span.recordException(e);
            throw e;
        }
        finally {
            span.end();
        }
    });
    logger.info('end db migration');
}
