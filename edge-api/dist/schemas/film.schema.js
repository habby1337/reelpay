"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayFilmResponseSchema = exports.FilmIdParamsSchema = exports.FilmSchema = void 0;
const zod_1 = require("zod");
const zod_to_openapi_1 = require("@asteasolutions/zod-to-openapi");
(0, zod_to_openapi_1.extendZodWithOpenApi)(zod_1.z);
exports.FilmSchema = zod_1.z.object({
    id: zod_1.z.uuidv7().openapi({ example: '...' }),
    title: zod_1.z.string().openapi({ example: '...' }),
    shortDescription: zod_1.z.string(),
    description: zod_1.z.string(),
    year: zod_1.z.number(),
    durationMinutes: zod_1.z.number(),
    tags: zod_1.z.array(zod_1.z.string()),
    priceUsd: zod_1.z.number(),
    posterUrl: zod_1.z.string().url(),
}).openapi('Film');
exports.FilmIdParamsSchema = zod_1.z.object({
    id: zod_1.z.uuidv7().openapi({ param: { name: 'id', in: 'path' }, example: '...' }),
});
exports.PlayFilmResponseSchema = zod_1.z.object({
    filmId: zod_1.z.uuidv7().openapi({ example: '...' }),
    hlsUrl: zod_1.z.string().url().openapi({ example: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' }),
    expiresAt: zod_1.z.string().datetime(),
}).openapi('PlayFilmResponse');
