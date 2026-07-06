import { z } from 'zod';

export const RoleNameSchema = z.enum(['user', 'admin']);

export const RoleSchema = z.object({
	id: z.string(),
	name: z.string(),
	role: RoleNameSchema,
});

export const UserSchema = z.object({
	id: z.string(),
	email: z.string().email(),
	password: z.string(),
	roles: z.array(RoleSchema),
});

export const EntitlementSchema = z.object({
	id: z.string(),
	userId: z.string(),
	filmId: z.string(),
	createdAt: z.coerce.date(),
	expiresAt: z.coerce.date(),
});

export type RoleName = z.infer<typeof RoleNameSchema>;
export type Role = z.infer<typeof RoleSchema>;
export type User = z.infer<typeof UserSchema>;
export type NewUser = Omit<User, 'roles'>;
export type Entitlement = z.infer<typeof EntitlementSchema>;
