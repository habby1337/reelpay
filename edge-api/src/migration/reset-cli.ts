import { resetDb } from './resetDb';

resetDb()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});
