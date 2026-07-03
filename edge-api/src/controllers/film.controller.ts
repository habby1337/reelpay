import { Request, Response } from 'express';
import { z } from 'zod';
import { v7 as uuidv7 } from 'uuid';
import filmService from '../services/film.service';
import { FilmIdParamsSchema, UploadUrlQuerySchema } from '../schemas/film.schema';
import { RawFileData } from '../interfaces/film';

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

export async function addFilm(req: Request<unknown, unknown, RawFileData>, res: Response) {
  const { title, description, year, durationMinutes, tags, priceUsd, posterUrl } = req.body;
  const result = await filmService.add('pending',title, description, year, durationMinutes, tags, priceUsd, posterUrl);
  res.json(result);
}

export async function getUploadUrl(_req: Request, res: Response) {
  const { key, fileType } = res.locals.validatedQuery as z.infer<typeof UploadUrlQuerySchema>;
  const uuid = uuidv7()
  console.log(key, uuid)
  const uploadUrl = await filmService.getUploadUrl(`${uuid}_raw`, fileType);
  res.json(uploadUrl);
}