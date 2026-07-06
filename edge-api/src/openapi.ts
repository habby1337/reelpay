// src/openapi.ts
import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import {
	FilmSchema,
	FilmIdParamsSchema,
	FilmUploadRequestSchema,
	PlayFilmResponseSchema,
	UploadUrlResponseSchema,
} from './schemas/film.schema';
import { UserSchema, RoleSchema, RequestUserRoleParamsSchema } from './schemas/user.schema';
import z from 'zod';

const registry = new OpenAPIRegistry();

const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
	type: 'http',
	scheme: 'bearer',
	bearerFormat: 'JWT',
});
const security = [{ [bearerAuth.name]: [] }];

const CredentialsSchema = UserSchema.pick({ email: true, password: true });
const UserResponseSchema = UserSchema.omit({ password: true });
const MessageSchema = z.object({ message: z.string() });

const json = (schema: z.ZodType) => ({ 'application/json': { schema } });

// Auth

registry.registerPath({
	method: 'post',
	path: '/api/auth/register',
	tags: ['Auth'],
	request: { body: { content: json(CredentialsSchema) } },
	responses: {
		201: { description: 'Utente registrato', content: json(MessageSchema) },
	},
});

registry.registerPath({
	method: 'post',
	path: '/api/auth/login',
	tags: ['Auth'],
	request: { query: CredentialsSchema },
	responses: {
		200: { description: 'Login effettuato', content: json(z.object({ token: z.string() })) },
		400: { description: 'Credenziali non valide' },
		404: { description: 'Utente non trovato' },
	},
});

registry.registerPath({
	method: 'get',
	path: '/api/auth/profile',
	tags: ['Auth'],
	security,
	responses: {
		200: {
			description: 'Profilo utente',
			content: json(z.object({ email: z.string(), roles: z.array(RoleSchema) })),
		},
		403: { description: 'Token mancante' },
	},
});

// Films

registry.registerPath({
	method: 'get',
	path: '/api/films',
	tags: ['Films'],
	security,
	responses: {
		200: { description: 'Lista film', content: json(z.array(FilmSchema)) },
		404: { description: 'Nessun film trovato' },
	},
});

registry.registerPath({
	method: 'post',
	path: '/api/films',
	tags: ['Films'],
	security,
	request: { body: { content: json(FilmUploadRequestSchema) } },
	responses: {
		200: { description: 'URL di upload generato', content: json(UploadUrlResponseSchema) },
	},
});

registry.registerPath({
	method: 'get',
	path: '/api/films/{id}',
	tags: ['Films'],
	security,
	request: { params: FilmIdParamsSchema },
	responses: {
		200: { description: 'Film', content: json(FilmSchema) },
		400: { description: 'ID non valido' },
		404: { description: 'Film non trovato' },
	},
});

registry.registerPath({
	method: 'post',
	path: '/api/films/{id}/play',
	tags: ['Films'],
	security,
	request: { params: FilmIdParamsSchema },
	responses: {
		200: { description: 'Dati di riproduzione', content: json(PlayFilmResponseSchema) },
	},
});

// Users

registry.registerPath({
	method: 'put',
	path: '/api/users/{userId}/roles/{roleId}',
	tags: ['Users'],
	security,
	request: { params: RequestUserRoleParamsSchema },
	responses: {
		200: { description: 'Ruolo assegnato', content: json(UserResponseSchema) },
		403: { description: 'Non autorizzato' },
		404: { description: 'Utente o ruolo non trovato' },
	},
});

registry.registerPath({
	method: 'post',
	path: '/api/users/{userId}/roles/{roleId}',
	tags: ['Users'],
	security,
	request: { params: RequestUserRoleParamsSchema },
	responses: {
		200: { description: 'Ruolo assegnato', content: json(UserResponseSchema) },
		403: { description: 'Non autorizzato' },
		404: { description: 'Utente o ruolo non trovato' },
	},
});

registry.registerPath({
	method: 'delete',
	path: '/api/users/{userId}/roles/{roleId}',
	tags: ['Users'],
	security,
	request: { params: RequestUserRoleParamsSchema },
	responses: {
		200: { description: 'Ruolo rimosso', content: json(UserResponseSchema) },
		403: { description: 'Non autorizzato' },
		404: { description: 'Utente o ruolo non trovato' },
	},
});

export const openApiDocument = new OpenApiGeneratorV3(registry.definitions).generateDocument({
	openapi: '3.0.0',
	info: { title: 'Edge API', version: '1.0.0' },
	servers: [{ url: 'http://api.localhost' }],
});
