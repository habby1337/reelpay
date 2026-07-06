import {
	type FilmFormFields,
	type FilmUploadRequest,
	type UploadUrlResponse,
	filmFormFieldsToMetadata,
	parseTagsInput,
} from '@habby1337/common/schemas';
import { clearToken, getToken } from '@/lib/auth';
import {
	MOCKS_ENABLED,
	mockDelay,
	mockFilms,
	mockJwt,
	mockRoles,
	mockUsers,
} from '@/lib/mocks';
import type {
	AdminUser,
	CreateUserPayload,
	Film,
	FilmUpdatePayload,
	LoginResponse,
	Role,
} from '@/lib/types';

export { parseTagsInput };

export const API_URL =
	process.env.NEXT_PUBLIC_API_URL ??
	(typeof window !== 'undefined' ? 'http://api.localhost' : '');

export type { FilmUploadRequest, UploadUrlResponse };

export class ApiError extends Error {
	constructor(
		message: string,
		public readonly status?: number,
	) {
		super(message);
		this.name = 'ApiError';
	}
}

async function parseResponseBody(res: Response): Promise<Record<string, unknown>> {
	const contentType = res.headers.get('content-type') ?? '';

	if (contentType.includes('application/json')) {
		return (await res.json().catch(() => ({}))) as Record<string, unknown>;
	}

	const text = await res.text().catch(() => '');

	if (text.trimStart().startsWith('<!DOCTYPE') || text.trimStart().startsWith('<html')) {
		if (res.status === 404) {
			throw new ApiError(
				`API not found (${API_URL || 'URL not configured'}). Make sure edge-api is running.`,
				res.status,
			);
		}
		throw new ApiError(`Invalid response from server (${res.status})`, res.status);
	}

	try {
		return JSON.parse(text) as Record<string, unknown>;
	} catch {
		throw new ApiError(text || `Request failed (${res.status})`, res.status);
	}
}

function errorMessageFrom(body: Record<string, unknown>, status: number): string {
	return (
		(typeof body.error === 'string' && body.error) ||
		(typeof body.message === 'string' && body.message) ||
		(typeof body.details === 'string' && body.details) ||
		`Request failed (${status})`
	);
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
	if (!API_URL) {
		throw new ApiError('NEXT_PUBLIC_API_URL is not configured');
	}

	const token = getToken();
	const res = await fetch(`${API_URL}${path}`, {
		...init,
		headers: {
			'Content-Type': 'application/json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...init.headers,
		},
	});

	if (res.status === 401 || res.status === 403) {
		clearToken();
	}

	const body = await parseResponseBody(res);

	if (!res.ok) {
		throw new ApiError(errorMessageFrom(body, res.status), res.status);
	}

	return body as T;
}

// ---------- Auth ----------

export async function login(email: string, password: string): Promise<LoginResponse> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		if (!email || password.length < 6) throw new ApiError('Invalid credentials', 400);
		return { token: mockJwt(email) };
	}

	const query = new URLSearchParams({ email, password });
	return apiFetch<LoginResponse>(`/api/auth/login?${query}`, { method: 'POST' });
}

// ---------- Films ----------

export async function getFilms(): Promise<Film[]> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		return [...mockFilms];
	}
	return apiFetch<Film[]>('/api/films');
}

export async function getFilm(id: string): Promise<Film> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		const film = mockFilms.find((f) => f.id === id);
		if (!film) throw new ApiError('Film not found', 404);
		return { ...film };
	}
	return apiFetch<Film>(`/api/films/${id}`);
}

/** Add on edge-api: PUT /api/films/{id} */
export async function updateFilm(id: string, payload: FilmUpdatePayload): Promise<Film> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		const index = mockFilms.findIndex((f) => f.id === id);
		if (index === -1) throw new ApiError('Film not found', 404);
		mockFilms[index] = { ...mockFilms[index], ...payload };
		return { ...mockFilms[index] };
	}
	return apiFetch<Film>(`/api/films/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

/** Add on edge-api: DELETE /api/films/{id} */
export async function deleteFilm(id: string): Promise<void> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		const index = mockFilms.findIndex((f) => f.id === id);
		if (index === -1) throw new ApiError('Film not found', 404);
		mockFilms.splice(index, 1);
		return;
	}
	await apiFetch(`/api/films/${id}`, { method: 'DELETE' });
}

// ---------- Users ----------

/** Add on edge-api: GET /api/users */
export async function getUsers(): Promise<AdminUser[]> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		return mockUsers.map((u) => ({ ...u, roles: [...u.roles] }));
	}
	return apiFetch<AdminUser[]>('/api/users');
}

export async function createUser(payload: CreateUserPayload): Promise<void> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		if (mockUsers.some((u) => u.email === payload.email)) {
			throw new ApiError('Email already registered', 409);
		}
		mockUsers.push({ id: `usr-${Date.now()}`, email: payload.email, roles: [] });
		return;
	}
	await apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}

/** Add on edge-api: DELETE /api/users/{userId} */
export async function deleteUser(userId: string): Promise<void> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		const index = mockUsers.findIndex((u) => u.id === userId);
		if (index === -1) throw new ApiError('User not found', 404);
		mockUsers.splice(index, 1);
		return;
	}
	await apiFetch(`/api/users/${userId}`, { method: 'DELETE' });
}

export async function assignRole(userId: string, roleId: string): Promise<AdminUser> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		const user = mockUsers.find((u) => u.id === userId);
		const role = mockRoles.find((r) => r.id === roleId);
		if (!user || !role) throw new ApiError('User or role not found', 404);
		if (!user.roles.some((r) => r.id === roleId)) user.roles.push(role);
		return { ...user, roles: [...user.roles] };
	}
	return apiFetch<AdminUser>(`/api/users/${userId}/roles/${roleId}`, { method: 'PUT' });
}

export async function removeRole(userId: string, roleId: string): Promise<AdminUser> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		const user = mockUsers.find((u) => u.id === userId);
		if (!user) throw new ApiError('User not found', 404);
		user.roles = user.roles.filter((r) => r.id !== roleId);
		return { ...user, roles: [...user.roles] };
	}
	return apiFetch<AdminUser>(`/api/users/${userId}/roles/${roleId}`, { method: 'DELETE' });
}

// ---------- Roles ----------

/** Add on edge-api: GET /api/roles */
export async function getRoles(): Promise<Role[]> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		return [...mockRoles];
	}
	return apiFetch<Role[]>('/api/roles');
}

// ---------- Upload ----------

export async function requestUploadUrl(payload: FilmUploadRequest): Promise<UploadUrlResponse> {
	if (MOCKS_ENABLED) {
		await mockDelay();
		return {
			url: 'https://mock-s3.localhost/upload',
			expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
			id: `raw-${Date.now()}`,
		};
	}
	return apiFetch<UploadUrlResponse>('/api/films', {
		method: 'POST',
		body: JSON.stringify(payload),
	});
}

export function uploadFileToPresignedUrl(
	url: string,
	file: File,
	onProgress?: (percent: number) => void,
): Promise<void> {
	if (MOCKS_ENABLED) {
		return new Promise((resolve) => {
			let percent = 0;
			const timer = setInterval(() => {
				percent = Math.min(percent + 12, 100);
				onProgress?.(percent);
				if (percent >= 100) {
					clearInterval(timer);
					resolve();
				}
			}, 180);
		});
	}

	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open('PUT', url);
		xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');

		xhr.upload.onprogress = (event) => {
			if (!event.lengthComputable || !onProgress) return;
			onProgress(Math.round((event.loaded / event.total) * 100));
		};

		xhr.onload = () => {
			if (xhr.status >= 200 && xhr.status < 300) {
				resolve();
				return;
			}
			reject(new ApiError(`S3 upload failed (${xhr.status})`, xhr.status));
		};

		xhr.onerror = () => reject(new ApiError('Network error while uploading the video'));
		xhr.send(file);
	});
}

export async function uploadVideo(
	fields: FilmFormFields,
	file: File,
	onProgress?: (percent: number) => void,
): Promise<UploadUrlResponse> {
	const metadata = filmFormFieldsToMetadata(fields, file.type || 'video/mp4');
	const uploadInfo = await requestUploadUrl({
		...metadata,
		fileName: file.name,
	});
	await uploadFileToPresignedUrl(uploadInfo.url, file, onProgress);
	return uploadInfo;
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
