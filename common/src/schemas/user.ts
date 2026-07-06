import { z } from 'zod';

type Zod = typeof z;

export function createUserSchemas(zod: Zod) {
	const RoleNameSchema = zod.enum(['user', 'admin']);

	const RoleSchema = zod.object({
		id: zod.string(),
		name: zod.string(),
		role: RoleNameSchema,
	});

	const UserSchema = zod.object({
		id: zod.string(),
		email: zod.string().email(),
		password: zod.string(),
		roles: zod.array(RoleSchema),
	});

	const EntitlementSchema = zod.object({
		id: zod.string(),
		userId: zod.string(),
		filmId: zod.string(),
		createdAt: zod.coerce.date(),
		expiresAt: zod.coerce.date(),
	});

	const RegisterUserRequestSchema = zod.object({
		email: zod.string().email(),
		password: zod.string().min(6),
	});

	const LoginQuerySchema = zod.object({
		email: zod.string().email(),
		password: zod.string(),
	});

	const LoginResponseSchema = zod.object({
		token: zod.string(),
	});

	const UserProfileSchema = zod.object({
		email: zod.string().email(),
		roles: zod.array(RoleSchema),
	});

	return {
		RoleNameSchema,
		RoleSchema,
		UserSchema,
		EntitlementSchema,
		RegisterUserRequestSchema,
		LoginQuerySchema,
		LoginResponseSchema,
		UserProfileSchema,
	};
}

export const {
	RoleNameSchema,
	RoleSchema,
	UserSchema,
	EntitlementSchema,
	RegisterUserRequestSchema,
	LoginQuerySchema,
	LoginResponseSchema,
	UserProfileSchema,
} = createUserSchemas(z);

export type RoleName = z.infer<typeof RoleNameSchema>;
export type Role = z.infer<typeof RoleSchema>;
export type User = z.infer<typeof UserSchema>;
export type NewUser = Omit<User, 'roles'>;
export type Entitlement = z.infer<typeof EntitlementSchema>;
export type RegisterUserRequest = z.infer<typeof RegisterUserRequestSchema>;
export type LoginQuery = z.infer<typeof LoginQuerySchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
