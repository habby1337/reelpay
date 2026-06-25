import { Router } from 'express';
import filmRoutes from './film.routes';

export const routes = Router();

routes.use('/films', filmRoutes);