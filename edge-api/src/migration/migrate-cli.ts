import path from 'path';
import { config } from 'dotenv';
import { destroyKnex, getLogger } from '@habby1337/common';
import { migrate } from './runMigration';

config({ path: path.resolve(__dirname, '../../../.env') });
config({ path: path.resolve(__dirname, '../../.env') });

migrate(getLogger().child({ module: 'edge-api' }))
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	})
	.finally(() => destroyKnex());
