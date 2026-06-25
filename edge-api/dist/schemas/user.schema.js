"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntitlementSchema = exports.UserSchema = exports.RoleSchema = void 0;
const zod_1 = require("zod");
exports.RoleSchema = zod_1.z.object({
    id: zod_1.z.string(),
});
exports.UserSchema = zod_1.z.object({
    id: zod_1.z.string(),
    username: zod_1.z.string(),
    roles: zod_1.z.array(exports.RoleSchema),
});
exports.EntitlementSchema = zod_1.z.object({
    id: zod_1.z.string(),
    userId: zod_1.z.string(),
    filmId: zod_1.z.string(),
    createdAt: zod_1.z.date(),
    expiresAt: zod_1.z.date(),
});
