import { FilmSchema, PlayFilmResponseSchema } from "../schemas/film.schema";
import { z } from "zod";

export type Film = z.infer<typeof FilmSchema>;
export type PlayResponse = z.infer<typeof PlayFilmResponseSchema>;
