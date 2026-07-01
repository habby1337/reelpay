import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export function validateParams<T extends ZodSchema>(schema: T) {
	return (req: Request, res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.params);
		if (!result.success) {
			return res.status(400).json({
				error: 'Validation failed',
				details: result.error.message,
			});
		}
		res.locals.validatedParams = result.data;
		next();
	};
}

export function validateQuery<T extends ZodSchema>(schema: T) {
	return (req: Request, res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.query);
		if (!result.success) {
			return res.status(400).json({
				error: 'Validation failed',
				details: result.error.message,
			});
		}
		res.locals.validatedQuery = result.data;
		next();
	};
}
