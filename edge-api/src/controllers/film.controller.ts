import { Request, Response } from 'express';
import { z } from 'zod';
import { v7 as uuidv7 } from 'uuid';
import filmService from '../services/film.service';
import { FilmIdParamsSchema } from '../schemas/film.schema';
import { RawFileData } from '../interfaces/film';
import { ensureError } from '@habby1337/common';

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
	const filmData = req.body;
	const uuid = uuidv7();
	try {
		const result = await filmService.add(`${uuid}_raw`, filmData);
		res.json(result);
	} catch (err) {
		res.status(500).json({ error: ensureError(err).message });
	}
}
