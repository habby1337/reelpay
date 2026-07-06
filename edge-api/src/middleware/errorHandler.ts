import { Request, Response } from 'express';
import { ensureError, getLogger, NotFoundError } from '@habby1337/common';

const logger = getLogger().child({ module: 'http' });

export function errorHandler(err: unknown, req: Request, res: Response) {
	const error = ensureError(err);
	logger.error(
		{ err: error, method: req.method, url: req.originalUrl },
		error.message,
	);

	if (res.headersSent) return;

	if (error instanceof NotFoundError) {
		res.status(404).json({ message: error.message });
		return;
	}

	res.status(500).json({ error: 'Internal server error' });
}
