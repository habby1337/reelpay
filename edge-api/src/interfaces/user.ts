import { RoleSchema, UserSchema, EntitlementSchema } from "../schemas/user.schema";
import { z } from "zod";

export type Role = z.infer<typeof RoleSchema>;
export type User = z.infer<typeof UserSchema>;
export type Entitlement = z.infer<typeof EntitlementSchema>;