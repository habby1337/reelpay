import type { Request, Response, NextFunction } from 'express';
import { getKnex } from './knex';

export const knexMiddleware = (req: Request, res: Response, next: NextFunction): void => {
	req.db = getKnex();
	next();
};

/** @deprecated Use knexMiddleware */
export const dbClientMiddleware = knexMiddleware;
