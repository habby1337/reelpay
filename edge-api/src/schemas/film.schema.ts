import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

export const FilmSchema = z.object({
  id: z.string().openapi({ example: '1' }),
  title: z.string(),
  description: z.string(),
  hlsUrl: z.string().url(),
}).openapi('Film');

export const FilmIdParamsSchema = z.object({
  id: z.string().uuid().openapi({ param: { name: 'id', in: 'path' }, example: '...' }),
});

export const PlayFilmResponseSchema = z.object({
  streamUrl: z.string().url(),
  expiresAt: z.string().datetime(),
}).openapi('PlayFilmResponse');