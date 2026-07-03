import { Router } from 'express';
import { getFilms, getFilmById, playFilm, addFilm} from '../controllers/film.controller';
import { FilmIdParamsSchema, } from '../schemas/film.schema';
import { validateParams } from '../middleware/validate';

const router = Router();

router.get('/', getFilms);

router.post('/', addFilm);


router.get('/:id', validateParams(FilmIdParamsSchema), getFilmById);

router.post('/:id/play', validateParams(FilmIdParamsSchema), playFilm);


export default router;