import { z } from 'zod';

type Zod = typeof z;

export function createFilmSchemas(zod: Zod) {
	const currentYear = new Date().getFullYear();

	const RawFileMetadataSchema = zod.object({
		title: zod.string().min(1),
		description: zod.string().min(1),
		year: zod.number().int().min(1900).max(currentYear),
		durationMinutes: zod.number().int().min(1).max(600),
		tags: zod.array(zod.string()),
		priceUsd: zod.number().min(0),
		posterUrl: zod.string().url(),
		fileType: zod.string().min(1),
	});

	const FilmUploadRequestSchema = RawFileMetadataSchema.extend({
		fileName: zod.string().min(1),
	});

	const FilmSchema = zod.object({
		id: zod.uuid(),
		title: zod.string(),
		description: zod.string(),
		year: zod.number().int(),
		durationMinutes: zod.number().int(),
		tags: zod.array(zod.string()),
		priceUsd: zod.number(),
		posterUrl: zod.string().url(),
		rawFileId: zod.string(),
	});

	const FilmIdParamsSchema = zod.object({
		id: zod.uuid(),
	});

	const PlayFilmResponseSchema = zod.object({
		filmId: zod.uuid(),
		hlsUrl: zod.string().url(),
		expiresAt: zod.string().datetime(),
	});

	const UploadUrlResponseSchema = zod.object({
		url: zod.string().url(),
		expiresAt: zod.string().datetime(),
		id: zod.string().optional(),
	});

	const RawFileSchema = zod.object({
		id: zod.uuid(),
		s3Key: zod.string(),
		data: RawFileMetadataSchema,
		createdAt: zod.coerce.date(),
		updatedAt: zod.coerce.date(),
	});

	const FilmTransformStatusSchema = zod.enum(['pending', 'processing', 'completed', 'failed']);

	return {
		RawFileMetadataSchema,
		FilmUploadRequestSchema,
		FilmSchema,
		FilmIdParamsSchema,
		PlayFilmResponseSchema,
		UploadUrlResponseSchema,
		RawFileSchema,
		FilmTransformStatusSchema,
	};
}

export const {
	RawFileMetadataSchema,
	FilmUploadRequestSchema,
	FilmSchema,
	FilmIdParamsSchema,
	PlayFilmResponseSchema,
	UploadUrlResponseSchema,
	RawFileSchema,
	FilmTransformStatusSchema,
} = createFilmSchemas(z);

export type RawFileMetadata = z.infer<typeof RawFileMetadataSchema>;
export type FilmUploadRequest = z.infer<typeof FilmUploadRequestSchema>;
export type Film = z.infer<typeof FilmSchema>;
export type PlayFilmResponse = z.infer<typeof PlayFilmResponseSchema>;
export type UploadUrlResponse = z.infer<typeof UploadUrlResponseSchema>;
export type RawFile = z.infer<typeof RawFileSchema>;
export type FilmTransformStatus = z.infer<typeof FilmTransformStatusSchema>;
