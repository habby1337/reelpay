/**
 * MOCK LAYER — remove when edge-api exposes the real endpoints.
 * Set NEXT_PUBLIC_USE_MOCKS=false (or delete this file and the
 * `if (MOCKS_ENABLED)` branches in lib/api.ts) to use the live API.
 */
import type { AdminUser, Film, Role } from '@/lib/types';

export const MOCKS_ENABLED = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false';

const MOCK_DELAY_MS = 400;

export function mockDelay(): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
}

export const mockRoles: Role[] = [
	{ id: 'role-admin', name: 'Administrator', role: 'admin' },
	{ id: 'role-user', name: 'Standard user', role: 'user' },
];

const poster = (seed: string) => `https://picsum.photos/seed/${seed}/400/600`;

export const mockFilms: Film[] = [
	{
		id: '0197a1e2-0001-7000-8000-000000000001',
		title: 'Midnight Circuit',
		description:
			'A gifted hacker discovers an underground network controlling global financial markets and must pick a side before dawn.',
		year: 2024,
		durationMinutes: 128,
		tags: ['thriller', 'action'],
		priceUsd: 9.99,
		posterUrl: poster('midnight-circuit'),
		rawFileId: 'raw-0001',
	},
	{
		id: '0197a1e2-0002-7000-8000-000000000002',
		title: 'The Silent Coast',
		description:
			'In a small coastal town, a journalist returns home for her father\'s funeral and reopens a case that was buried thirty years ago.',
		year: 2023,
		durationMinutes: 112,
		tags: ['drama', 'mystery'],
		priceUsd: 7.49,
		posterUrl: poster('silent-coast'),
		rawFileId: 'raw-0002',
	},
	{
		id: '0197a1e2-0003-7000-8000-000000000003',
		title: 'Orbital Decay',
		description:
			'The crew of a decommissioned space station has 72 hours to repair life support while orbital debris closes in.',
		year: 2025,
		durationMinutes: 141,
		tags: ['sci-fi', 'thriller'],
		priceUsd: 12.99,
		posterUrl: poster('orbital-decay'),
		rawFileId: 'raw-0003',
	},
	{
		id: '0197a1e2-0004-7000-8000-000000000004',
		title: 'Flour and Dust',
		description:
			'The true story of a Sicilian baker who turned his oven into a refuge for those fleeing the mob in the 1960s.',
		year: 2022,
		durationMinutes: 105,
		tags: ['drama', 'historical'],
		priceUsd: 5.99,
		posterUrl: poster('flour-dust'),
		rawFileId: 'raw-0004',
	},
	{
		id: '0197a1e2-0005-7000-8000-000000000005',
		title: 'Neon Harvest',
		description:
			'In an alternate Tokyo where memories grow like plants, a memory gardener steals the wrong recollection from the wrong person.',
		year: 2024,
		durationMinutes: 119,
		tags: ['sci-fi', 'noir'],
		priceUsd: 10.99,
		posterUrl: poster('neon-harvest'),
		rawFileId: 'raw-0005',
	},
	{
		id: '0197a1e2-0006-7000-8000-000000000006',
		title: 'The Weight of Clouds',
		description:
			'A meteorologist obsessed with the perfect forecast loses everything in a storm he never saw coming, and starts over at a mountain observatory.',
		year: 2021,
		durationMinutes: 97,
		tags: ['drama'],
		priceUsd: 4.99,
		posterUrl: poster('weight-clouds'),
		rawFileId: 'raw-0006',
	},
	{
		id: '0197a1e2-0007-7000-8000-000000000007',
		title: 'Backstage Empire',
		description:
			'Behind the scenes of Europe\'s biggest music festival, three improvised roadies must save the closing concert from sabotage.',
		year: 2025,
		durationMinutes: 134,
		tags: ['comedy', 'music'],
		priceUsd: 11.49,
		posterUrl: poster('backstage-empire'),
		rawFileId: 'raw-0007',
	},
	{
		id: '0197a1e2-0008-7000-8000-000000000008',
		title: 'Cartography of Goodbye',
		description:
			'Two former lovers are forced to finish mapping a disappearing glacier together on one last expedition.',
		year: 2023,
		durationMinutes: 108,
		tags: ['romance', 'drama'],
		priceUsd: 6.99,
		posterUrl: poster('cartography-goodbye'),
		rawFileId: 'raw-0008',
	},
];

export const mockUsers: AdminUser[] = [
	{ id: 'usr-0001', email: 'admin@reelpay.io', roles: [mockRoles[0], mockRoles[1]] },
	{ id: 'usr-0002', email: 'marta.ferri@reelpay.io', roles: [mockRoles[0]] },
	{ id: 'usr-0003', email: 'luca.bianchi@example.com', roles: [mockRoles[1]] },
	{ id: 'usr-0004', email: 'sofia.ricci@example.com', roles: [mockRoles[1]] },
	{ id: 'usr-0005', email: 'andrea.colombo@example.com', roles: [mockRoles[1]] },
	{ id: 'usr-0006', email: 'giulia.moretti@example.com', roles: [mockRoles[1]] },
	{ id: 'usr-0007', email: 'paolo.greco@example.com', roles: [] },
];

/** Unsigned mock JWT so decodeToken() works in mock mode */
export function mockJwt(email: string): string {
	const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
	const payload = btoa(
		JSON.stringify({
			id: 'usr-0001',
			email,
			roles: ['admin'],
			exp: Math.floor(Date.now() / 1000) + 60 * 60,
		}),
	);
	return `${header}.${payload}.mock`;
}
