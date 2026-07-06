import { Router } from 'express';
import { getFilms, getFilmById, playFilm, addRawFilm } from '../controllers/film.controller';
import { FilmIdParamsSchema, FilmUploadRequestSchema } from '../schemas/film.schema';
import { validateBody, validateParams } from '../middleware/validate';

const router = Router();

router.get('/', getFilms);

router.post('/', validateBody(FilmUploadRequestSchema), addRawFilm);

router.get('/:id', validateParams(FilmIdParamsSchema), getFilmById);

router.post('/:id/play', validateParams(FilmIdParamsSchema), playFilm);

export default router;
