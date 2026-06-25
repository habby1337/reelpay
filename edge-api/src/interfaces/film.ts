import { FilmSchema } from "../schemas/film.schema";
import { z } from "zod";

export interface Film extends z.infer<typeof FilmSchema> {}