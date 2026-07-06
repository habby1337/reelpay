import { RequestHandler, Router } from 'express';
import filmRoutes from './film.routes';
import authRoutes from './auth.routes';
import { authenticateJWT } from '../middleware/authMiddleware';

interface RouteMount {
	prefix: string;
	router: Router;
	middleware?: RequestHandler[];
}

// Single source of truth for mounted routers, also used by the OpenAPI coverage test
export const routeMounts: RouteMount[] = [
	{ prefix: '/auth', router: authRoutes },
	{ prefix: '/films', router: filmRoutes, middleware: [authenticateJWT] },
];

export const routes = Router();
for (const { prefix, router, middleware = [] } of routeMounts) {
	routes.use(prefix, ...middleware, router);
}
