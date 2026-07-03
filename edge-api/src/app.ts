import express from 'express';
import { routes } from './routes';
import { openApiDocument } from './openapi';
import { apiReference } from '@scalar/express-api-reference';
import cors from 'cors';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import { dbClientMiddleware } from '@habby1337/common';

const defaultOrigins = ['http://admin.localhost', 'http://localhost', 'http://web.localhost'];
const corsOrigins =
	process.env.CORS_ORIGINS?.split(',')
		.map((o) => o.trim())
		.filter(Boolean) ?? defaultOrigins;

export const app = express();

app.use(cors({ origin: corsOrigins }));
app.use(requestLogger);
app.use((req, res, next) => dbClientMiddleware(req, res, next))

app.get('/api/openapi.json', (_req, res) => {
	res.json(openApiDocument);
});

app.use(
	'/api/docs',
	apiReference({
		url: '/api/openapi.json',
	}),
);

app.use(express.json());

app.use('/api', routes);

app.use(errorHandler);
