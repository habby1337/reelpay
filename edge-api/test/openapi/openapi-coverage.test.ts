import { describe, it } from 'mocha';
import assert from 'assert';
import { Router } from 'express';

const API_PREFIX = '/api';

// FilmService legge questi env al momento dell'import
process.env.S3_RAW_ITEMS_BUCKET_NAME ??= 'test-raw';
process.env.S3_HLS_ITEMS_BUCKET_NAME ??= 'test-hls';

interface RouteLayer {
	route?: { path: string; methods: Record<string, boolean> };
}

/** Converte le route Express in chiavi "method path" in formato OpenAPI (es. "get /api/films/{id}") */
function listExpressEndpoints(mounts: { prefix: string; router: Router }[]): string[] {
	return mounts.flatMap(({ prefix, router }) =>
		(router.stack as RouteLayer[]).flatMap((layer) => {
			if (!layer.route) return [];
			const path = (API_PREFIX + prefix + layer.route.path)
				.replace(/\/$/, '')
				.replace(/:(\w+)/g, '{$1}');
			return Object.keys(layer.route.methods).map((method) => `${method} ${path}`);
		}),
	);
}

function listOpenApiEndpoints(paths: Record<string, object>): string[] {
	return Object.entries(paths).flatMap(([path, methods]) =>
		Object.keys(methods).map((method) => `${method} ${path}`),
	);
}

describe('openapi coverage', () => {
	it('should document every express route and have no stale paths', async () => {
		const { routeMounts } = await import('../../src/routes');
		const { openApiDocument } = await import('../../src/openapi');

		const expressEndpoints = listExpressEndpoints(routeMounts);
		const openApiEndpoints = listOpenApiEndpoints(openApiDocument.paths ?? {});

		const missing = expressEndpoints.filter((e) => !openApiEndpoints.includes(e));
		const stale = openApiEndpoints.filter((e) => !expressEndpoints.includes(e));

		assert.deepStrictEqual(
			missing,
			[],
			`Route non documentate: aggiungi registry.registerPath(...) in src/openapi.ts per: ${missing.join(', ')}`,
		);
		assert.deepStrictEqual(
			stale,
			[],
			`Path in src/openapi.ts senza route corrispondente (rimuovili o aggiungi la route): ${stale.join(', ')}`,
		);
	});
});
