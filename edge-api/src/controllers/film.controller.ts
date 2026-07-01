import { Request, Response } from 'express';
import { z } from 'zod';
import filmService from '../services/film.service';
import { FilmIdParamsSchema, UploadUrlQuerySchema } from '../schemas/film.schema';

export async function getFilms(req: Request, res: Response) {
  const films = await filmService.getAll();
  if (!films) return res.status(404).json({ error: 'No films found' });
  res.json(films);
}

export async function getFilmById(_req: Request, res: Response) {
  const { id } = res.locals.validatedParams as z.infer<typeof FilmIdParamsSchema>;
  const film = await filmService.getById(id);
  if (!film) return res.status(404).json({ error: 'Film not found' });
  res.json(film);
}

export async function playFilm(_req: Request, res: Response) {
  const { id } = res.locals.validatedParams as z.infer<typeof FilmIdParamsSchema>;
  const film = await filmService.play(id);
  res.json(film);
}

export async function getUploadUrl(_req: Request, res: Response) {
  const { key, fileType } = res.locals.validatedQuery as z.infer<typeof UploadUrlQuerySchema>;
  const uploadUrl = await filmService.getUploadUrl(key, fileType);
  res.json(uploadUrl);
}