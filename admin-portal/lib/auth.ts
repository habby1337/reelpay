import type { RoleName } from '@/lib/types';

const TOKEN_KEY = 'admin-portal.token';

export type TokenPayload = {
	id: string;
	email: string;
	roles: RoleName[];
	exp?: number;
};

export function getToken(): string | null {
	if (typeof window === 'undefined') return null;
	return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
	window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
	window.localStorage.removeItem(TOKEN_KEY);
}

export function decodeToken(token: string): TokenPayload | null {
	try {
		const payload = token.split('.')[1];
		const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
		if (typeof decoded.email !== 'string') return null;
		return decoded as TokenPayload;
	} catch {
		return null;
	}
}

export function isTokenExpired(payload: TokenPayload): boolean {
	return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
}
