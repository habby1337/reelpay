import { Request, Response } from "express";
import { RequestUserRoleParams } from "../interfaces/user";
import { UserService } from "../services/user.service";
import { NotFoundError } from "@habby1337/common";

export const setUserRoles = async (req: Request<RequestUserRoleParams>, res: Response): Promise<void> => {
  const { userId, roleId} = req.params;

  try {
  const user = await UserService.setUserRole(req.db, userId, roleId)
  res.status(200).json(user);
  } catch (error) {
    if (error instanceof NotFoundError) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

export const removeUserRole = async (req: Request<RequestUserRoleParams>, res: Response): Promise<void> => {
  const { userId, roleId} = req.params;

  try {
    const user = await UserService.removeUserRole(req.db, userId, roleId)
    res.status(200).json(user);
  } catch (error) {
    if (error instanceof NotFoundError) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
}}