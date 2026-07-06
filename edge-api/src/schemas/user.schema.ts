import { z } from "zod";

export const RoleSchema = z.object({
  id: z.string(),
});

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  password: z.string(),
  roles: z.array(RoleSchema),
});

export const EntitlementSchema = z.object({
  id: z.string(),
  userId: z.string(),
  filmId: z.string(),
  createdAt: z.date(),
  expiresAt: z.date(),
});