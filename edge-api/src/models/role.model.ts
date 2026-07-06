import { AppKnex, NotFoundError, Role, roleFromRow } from "@habby1337/common";

export class RoleModel {
  static async getRoleById(db: AppKnex, roleId: string): Promise<Role> {
    const role = await db('roles').where({ id: roleId }).first();
    if (!role) throw new NotFoundError('Role not found');
    return roleFromRow(role);
  }

  static async setUserRole(db: AppKnex, userId: string, roleId: string): Promise<void> {
    await db('users_roles').insert({ user_id: userId, role_id: roleId });
  }

  static async removeUserRole(db: AppKnex, userId: string, roleId: string): Promise<void> {
    await db('users_roles').where({ user_id: userId, role_id: roleId }).delete();
  }
}