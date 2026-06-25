import { FilmSchema, PlayFilmResponseSchema } from "../schemas/film.schema";
import { z } from "zod";

export interface Film extends z.infer<typeof FilmSchema> {}
export interface PlayResponse extends z.infer<typeof PlayFilmResponseSchema> {}
