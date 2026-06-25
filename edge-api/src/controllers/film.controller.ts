import { Request, Response } from 'express';
import filmService from '../services/film.service';

export async function getFilms(req: Request, res: Response) {
  const films = await filmService.getAll();
  if (!films) return res.status(404).json({ error: 'No films found' });
  res.json(films);
}

export async function getFilmById(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;
  const film = await filmService.getById(id);
  if (!film) return res.status(404).json({ error: 'Film not found' });
  res.json(film);
}

export async function playFilm(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;
  const film = await filmService.play(id);
  res.json(film);
}