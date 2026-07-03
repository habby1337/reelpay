import { FilmSchema, PlayFilmResponseSchema, RawFileDataSchema, RawFileSchema, TransformStatusSchema } from "../schemas/film.schema";
import { z } from "zod";

export type Film = z.infer<typeof FilmSchema>;
export type PlayResponse = z.infer<typeof PlayFilmResponseSchema>;

export type RawFile = z.infer<typeof RawFileSchema>;
export type RawFileData = z.infer<typeof RawFileDataSchema>;

export type TransformStatus = z.infer<typeof TransformStatusSchema>;