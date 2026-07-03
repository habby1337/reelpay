import { DbClient } from '@habby1337/common';
declare global {
	namespace Express {
		interface Request {
			dbClient: DbClient;
			keepDbConn: boolean;
		}
		interface Locals {
			validatedParams?: unknown;
			validatedQuery?: unknown;
		}
	}
}

export {};
