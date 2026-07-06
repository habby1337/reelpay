import z from 'zod';
import { RequestUserRoleParamsSchema } from '../schemas/user.schema';

export type { User, Role, Entitlement } from '@habby1337/common';
export type RequestUserRoleParams = z.infer<typeof RequestUserRoleParamsSchema>;