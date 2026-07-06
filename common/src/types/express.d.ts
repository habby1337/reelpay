import type { AppKnex } from './db/types';

declare global {
	namespace Express {
		interface Request {
			db: AppKnex;
		}
	}
}

export {};
