import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

export const FilmSchema = z.object({
  id: z.uuidv7().openapi({ example: '...' }),
  title: z.string().openapi({ example: '...' }),
  shortDescription: z.string(),
  description: z.string(),
  year: z.number(),
  durationMinutes: z.number(),
  tags: z.array(z.string()),
  priceUsd: z.number(),
  posterUrl: z.string().url(),
}).openapi('Film');

export const FilmIdParamsSchema = z.object({
  id: z.uuidv7().openapi({ param: { name: 'id', in: 'path' }, example: '...' }),
});

export const PlayFilmResponseSchema = z.object({
  filmId: z.uuidv7().openapi({ example: '...' }),
  hlsUrl: z.string().url().openapi({ example: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' }),
  expiresAt: z.string().datetime(),
}).openapi('PlayFilmResponse');

export const UploadUrlQuerySchema = z.object({
  key: z.string().openapi({ example: 'video.mp4' }),
  fileType: z.string().openapi({ example: 'video/mp4' }),
}).openapi('UploadUrlQuery');

export const RawFileDataSchema = z.object({
  title: z.string().openapi({ example: 'Superman'}),
  description: z.string().openapi({ example: 'A story about a man who becomes a superhero'}),
  year: z.number().openapi({ example: 2021}),
  durationMinutes: z.number().openapi({ example: 120}),
  tags: z.array(z.string()).openapi({ example: ['action', 'superhero']}),
  priceUsd: z.number().openapi({ example: 10.99}),
  posterUrl: z.string().url().openapi({ example: 'https://example.com/poster.jpg'}),
  fileType: z.string().openapi({ example: 'video/mp4' }),
}).openapi('RawFileData');

export const RawFileSchema = z.object({
  id: z.uuidv7().openapi({ example: '...' }),
  filmId: z.uuidv7().openapi({ example: '...' }),
  s3Key: z.string().openapi({ example: '...' }),
  data: RawFileDataSchema,
  createdAt: z.string().datetime().openapi({ example: '2021-01-01T00:00:00Z' }),
}).openapi('RawFile');

export const TransformStatusSchema = z.enum(['pending', 'processing', 'completed', 'failed']).openapi({ example: 'pending' });
