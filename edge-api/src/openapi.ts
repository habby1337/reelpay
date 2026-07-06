// src/openapi.ts
import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { FilmSchema, FilmIdParamsSchema} from './schemas/film.schema';
import z from 'zod';
import { NewUser } from './schemas/user.schema';

const registry = new OpenAPIRegistry();

registry.registerPath({
  method: 'get',
  path: '/api/films',
  tags: ['Films'],
  responses: {
    200: {
      description: 'Lista film',
      content: { 'application/json': { schema: z.array(FilmSchema) } },
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/films/{id}',
  tags: ['Films'],
  request: { params: FilmIdParamsSchema },
  responses: {
    200: { description: 'Film', content: { 'application/json': { schema: FilmSchema } } },
    400: { description: 'ID non valido' },
    404: { description: 'Film non trovato' },
  },
});


export const openApiDocument = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: '3.0.0',
  info: { title: 'Edge API', version: '1.0.0' },
  servers: [{ url: 'http://localhost:8080' }],
});