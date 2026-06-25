import { Router } from 'express';
import { getFilms, getFilmById, playFilm } from '../controllers/film.controller';

const router = Router();

router.get('/', getFilms);

router.get('/:id', getFilmById);

router.post('/:id/play', playFilm);

export default router;