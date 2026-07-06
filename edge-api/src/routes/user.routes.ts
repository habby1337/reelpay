import { Router } from "express";
import { validateParams } from "../middleware/validate";
import { RequestUserRoleParamsSchema } from "../schemas/user.schema";
import { removeUserRole, setUserRoles } from "../controllers/user.controller";

const router = Router();

router.put('/:userId/roles/:roleId', validateParams(RequestUserRoleParamsSchema), setUserRoles);
router.post('/:userId/roles/:roleId', validateParams(RequestUserRoleParamsSchema), setUserRoles);

router.delete('/:userId/roles/:roleId', validateParams(RequestUserRoleParamsSchema), removeUserRole);

export default router;