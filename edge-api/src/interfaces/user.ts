import { RoleSchema, UserSchema, EntitlementSchema } from "../schemas/user.schema";
import { z } from "zod";

export interface Role extends z.infer<typeof RoleSchema> {}
export interface User extends z.infer<typeof UserSchema> {}
export interface Entitlement extends z.infer<typeof EntitlementSchema> {}