import type { Film, Role, RoleName, User } from '@habby1337/common/schemas';

export type { Film, Role, RoleName };

/** User as returned by admin APIs (never includes password) */
export type AdminUser = Omit<User, 'password'>;

export type LoginResponse = { token: string };

export type CreateUserPayload = { email: string; password: string };

/** Payload per PUT /api/films/{id} — endpoint da aggiungere su edge-api */
export type FilmUpdatePayload = Omit<Film, 'id' | 'rawFileId'>;
