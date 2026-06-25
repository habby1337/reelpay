"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayFilmResponseSchema = exports.FilmIdParamsSchema = exports.FilmSchema = void 0;
const zod_1 = require("zod");
const zod_to_openapi_1 = require("@asteasolutions/zod-to-openapi");
(0, zod_to_openapi_1.extendZodWithOpenApi)(zod_1.z);
exports.FilmSchema = zod_1.z.object({
    id: zod_1.z.string().openapi({ example: '1' }),
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    hlsUrl: zod_1.z.string().url(),
}).openapi('Film');
exports.FilmIdParamsSchema = zod_1.z.object({
    id: zod_1.z.string().uuid().openapi({ param: { name: 'id', in: 'path' }, example: '...' }),
});
exports.PlayFilmResponseSchema = zod_1.z.object({
    streamUrl: zod_1.z.string().url(),
    expiresAt: zod_1.z.string().datetime(),
}).openapi('PlayFilmResponse');
