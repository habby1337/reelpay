import { Router } from 'express';
import filmRoutes from './film.routes';
import authRoutes from './auth.routes';
import { authenticateJWT } from '../middleware/authMiddleware';

export const routes = Router();

routes.use('/auth', authRoutes)
routes.use('/films', authenticateJWT, filmRoutes);