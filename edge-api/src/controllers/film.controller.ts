import { Request, Response } from 'express';
import { z } from 'zod';
import { v7 as uuidv7 } from 'uuid';
import filmService from '../services/film.service';
import { FilmIdParamsSchema, FilmUploadRequestSchema } from '../schemas/film.schema';
import { ensureError, getLogger } from '@habby1337/common';

export async function getFilms(req: Request, res: Response) {
	const films = await filmService.getAll(req.db);
	if (!films.length) return res.status(404).json({ error: 'No films found' });
	res.json(films);
}

export async function getFilmById(req: Request, res: Response) {
	const { id } = res.locals.validatedParams as z.infer<typeof FilmIdParamsSchema>;
	const film = await filmService.getById(req.db, id);
	if (!film) return res.status(404).json({ error: 'Film not found' });
	res.json(film);
}

export async function playFilm(_req: Request, res: Response) {
	const { id } = res.locals.validatedParams as z.infer<typeof FilmIdParamsSchema>;
	const film = await filmService.play(id);
	res.json(film);
}

export async function addRawFilm(req: Request, res: Response) {
	const filmData = res.locals.validatedBody as z.infer<typeof FilmUploadRequestSchema>;
	const uuid = uuidv7();

	getLogger().debug({ component: 'film-controller', message: 'Adding film', filmData });

	try {
		const createdBy = req.user?.id ?? 'system';
		const result = await filmService.addRawFilm(req.db, uuid, filmData, createdBy);
		res.json(result);
	} catch (err) {
		const e = ensureError(err);
		getLogger().error({
			component: 'film-controller',
			message: `Failed to add film: ${e.message}`,
			stack: e.stack,
		});
		res.status(500).json({ error: 'Failed to add film' });
	}
}
