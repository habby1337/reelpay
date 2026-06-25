"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openApiDocument = void 0;
// src/openapi.ts
const zod_to_openapi_1 = require("@asteasolutions/zod-to-openapi");
const film_schema_1 = require("./schemas/film.schema");
const zod_1 = __importDefault(require("zod"));
const registry = new zod_to_openapi_1.OpenAPIRegistry();
registry.registerPath({
    method: 'get',
    path: '/api/films',
    tags: ['Films'],
    responses: {
        200: {
            description: 'Lista film',
            content: { 'application/json': { schema: zod_1.default.array(film_schema_1.FilmSchema) } },
        },
    },
});
registry.registerPath({
    method: 'get',
    path: '/api/films/{id}',
    tags: ['Films'],
    request: { params: film_schema_1.FilmIdParamsSchema },
    responses: {
        200: { description: 'Film', content: { 'application/json': { schema: film_schema_1.FilmSchema } } },
        400: { description: 'ID non valido' },
        404: { description: 'Film non trovato' },
    },
});
exports.openApiDocument = new zod_to_openapi_1.OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.0',
    info: { title: 'Edge API', version: '1.0.0' },
    servers: [{ url: 'http://localhost:8080' }],
});
