import express from 'express';
import { routes } from './routes'
import { openApiDocument } from './openapi';
import { apiReference } from '@scalar/express-api-reference';

export const app = express();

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