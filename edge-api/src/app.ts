import express from 'express';
import { routes } from './routes'
import { openApiDocument } from './openapi';
import { apiReference } from '@scalar/express-api-reference';
import cors from 'cors';
import { getLogger } from '@habby1337/common';

export const app = express();

try {

  app.use(cors({ origin: 'http://localhost'}))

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
} catch(e) {
  getLogger().error(e);
  throw e;
}