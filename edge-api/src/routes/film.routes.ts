import { Router } from 'express';
import { getFilms, getFilmById, playFilm, getUploadUrl } from '../controllers/film.controller';
import { FilmIdParamsSchema, UploadUrlQuerySchema } from '../schemas/film.schema';
import { validateParams, validateQuery } from '../middleware/validate';

const router = Router();

router.get('/', getFilms);

router.get('/upload-url', validateQuery(UploadUrlQuerySchema), getUploadUrl);

router.get('/:id', validateParams(FilmIdParamsSchema), getFilmById);

router.post('/:id/play', validateParams(FilmIdParamsSchema), playFilm);


export default router;