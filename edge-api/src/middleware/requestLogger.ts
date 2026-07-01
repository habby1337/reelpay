import { Request, Response, NextFunction } from 'express';
import { getLogger } from '@habby1337/common';

const logger = getLogger().child({ module: 'http' });

export function requestLogger(req: Request, res: Response, next: NextFunction) {
	const start = Date.now();

	res.on('finish', () => {
		const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
		logger[level]({
			method: req.method,
			url: req.originalUrl,
			status: res.statusCode,
			durationMs: Date.now() - start,
		});
	});

	next();
}
