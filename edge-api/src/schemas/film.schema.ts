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