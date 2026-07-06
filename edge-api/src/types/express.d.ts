import type { AppKnex } from '@habby1337/common';

declare global {
	namespace Express {
		interface Request {
			db: AppKnex;
			user?: { id: string };
		}
		interface Locals {
			validatedParams?: unknown;
			validatedQuery?: unknown;
			validatedBody?: unknown;
		}
	}
}

export {};
