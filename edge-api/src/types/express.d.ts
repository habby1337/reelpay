import type { AppKnex, Role } from '@habby1337/common';

declare global {
	namespace Express {
		interface Request {
			db: AppKnex;
			user?: { id: string, email: string, roles: Role[] };
		}
		interface Locals {
			validatedParams?: unknown;
			validatedQuery?: unknown;
			validatedBody?: unknown;
		}
	}
}

export {};
