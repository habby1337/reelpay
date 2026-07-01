import { Request, Response, NextFunction } from 'express';
import { ensureError, getLogger } from '@habby1337/common';

const logger = getLogger().child({ module: 'http' });

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
	const error = ensureError(err);
	logger.error(
		{ err: error, method: req.method, url: req.originalUrl },
		error.message,
	);

	if (!res.headersSent) {
		res.status(500).json({ error: 'Internal server error' });
	}
}
