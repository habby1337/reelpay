import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { createFilmSchemas } from '@habby1337/common';

extendZodWithOpenApi(z);

const base = createFilmSchemas(z);

export const FilmSchema = base.FilmSchema.openapi('Film');
export const FilmIdParamsSchema = base.FilmIdParamsSchema.openapi('FilmIdParams');
export const FilmUploadRequestSchema = base.FilmUploadRequestSchema.openapi('FilmUploadRequest');
export const PlayFilmResponseSchema = base.PlayFilmResponseSchema.openapi('PlayFilmResponse');
export const UploadUrlResponseSchema = base.UploadUrlResponseSchema.openapi('UploadUrlResponse');
export const RawFileMetadataSchema = base.RawFileMetadataSchema.openapi('RawFileMetadata');
/** @deprecated Use RawFileMetadataSchema */
export const RawFileDataSchema = RawFileMetadataSchema;
export const RawFileSchema = base.RawFileSchema.openapi('RawFile');
export const TransformStatusSchema = base.FilmTransformStatusSchema.openapi('TransformStatus');

export type {
	Film,
	FilmUploadRequest,
	PlayFilmResponse,
	RawFile,
	RawFileMetadata,
	UploadUrlResponse,
} from '@habby1337/common';
