import { AppKnex, NotFoundError, Role, User } from "@habby1337/common";
import { UserModel } from "../models/user.model";
import { RoleModel } from "../models/role.model";

export class UserService {
  static async createUser(db: AppKnex, user: Omit<User, 'roles'>): Promise<void> {
    const newUser = await UserModel.createUser(db, user);
    return newUser;
  }

  static async getUserByEmail(db: AppKnex, email: string): Promise<User> {
    // add caching?
    const user = await UserModel.getUserByEmail(db, email);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  static async getUserById(db: AppKnex, userId: string): Promise<User> {
    const user = await UserModel.getUserById(db, userId);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  static async getUserRoles(db: AppKnex, userId: string): Promise<Role[]> {
    const roles = await RoleModel.getRoleByUserId(db, userId)
    if (!roles) throw new NotFoundError('User has no roles');
    return roles;
  }

  static async setUserRole(db: AppKnex, userId: string, roleId: string): Promise<void> {
    const user = await this.getUserById(db, userId);
    if (!user) throw new NotFoundError('User not found');

    const role = await RoleModel.getRoleById(db, roleId);
    if (!role) throw new NotFoundError('Role not found');

    await RoleModel.setUserRole(db, userId, roleId);
  }

  static async removeUserRole(db: AppKnex, userId: string, roleId: string): Promise<void> {
    const user = await this.getUserById(db, userId);
    if (!user) throw new NotFoundError('User not found');

    const role = await RoleModel.getRoleById(db, roleId);
    if (!role) throw new NotFoundError('Role not found');

    await RoleModel.removeUserRole(db, userId, roleId);
  }
}