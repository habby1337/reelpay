import { z } from 'zod';

export {
	RoleSchema,
	UserSchema,
	EntitlementSchema,
	type Role,
	type User,
	type NewUser,
	type Entitlement,
} from '@habby1337/common';

export const RequestUserRoleParamsSchema = z.object({
	userId: z.string().uuid(),
	roleId: z.string().uuid(),
})	