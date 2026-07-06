import type { RolesRow, UsersRow } from '../db/types';
import type { Role, User } from '../schemas/user';
export type { Role, User, Entitlement, RoleName } from '../schemas/user';

export function userFromRow(row: UsersRow, roles: Role[] = []): Omit<User, 'password'> {
	return {
		id: row.id,
		email: row.email,
		roles,
	};
}

export function roleFromRow(row: RolesRow): Role {
	return {
		id: row.id,
		name: row.name,
		role: row.role,
	};
}

