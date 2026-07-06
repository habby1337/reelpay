import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { getLogger } from '@habby1337/common';

const logger = getLogger().child({ module: 'validate' });

export function validateParams<T extends ZodSchema>(schema: T) {
	return (req: Request, res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.params);
		if (!result.success) {
			logger.warn({ url: req.originalUrl, details: result.error.message }, 'params validation failed');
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
			logger.warn({ url: req.originalUrl, details: result.error.message }, 'query validation failed');
			return res.status(400).json({
				error: 'Validation failed',
				details: result.error.message,
			});
		}
		res.locals.validatedQuery = result.data;
		next();
	};
}

export function validateBody<T extends ZodSchema>(schema: T) {
	return (req: Request, res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.body);
		if (!result.success) {
			logger.warn({ url: req.originalUrl, details: result.error.message }, 'body validation failed');
			return res.status(400).json({
				error: 'Validation failed',
				details: result.error.message,
			});
		}
		res.locals.validatedBody = result.data;
		next();
	};
}
