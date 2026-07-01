declare global {
	namespace Express {
		interface Locals {
			validatedParams?: unknown;
			validatedQuery?: unknown;
		}
	}
}

export {};
