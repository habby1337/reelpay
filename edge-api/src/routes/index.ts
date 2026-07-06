import { RequestHandler, Router } from 'express';
import { authenticateJWT, requiredRole } from '../middleware/authMiddleware';
import filmRoutes from './film.routes';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';

interface RouteMount {
	prefix: string;
	router: Router;
	middleware?: RequestHandler[];
}

// Single source of truth for mounted routers, also used by the OpenAPI coverage test
export const routeMounts: RouteMount[] = [
	{ prefix: '/auth', router: authRoutes },
	{ prefix: '/films', router: filmRoutes, middleware: [authenticateJWT] },
  { prefix: '/users', router: userRoutes, middleware: [authenticateJWT, requiredRole('admin')] },
];

export const routes = Router();
for (const { prefix, router, middleware = [] } of routeMounts) {
	routes.use(prefix, ...middleware, router);
}
