import { AppKnex, NotFoundError, Role, roleFromRow } from "@habby1337/common";

export class RoleModel {
  static async getRoleById(db: AppKnex, roleId: string): Promise<Role> {
    const role = await db('roles').where({ id: roleId }).first();
    if (!role) throw new NotFoundError('Role not found');
    return roleFromRow(role);
  }

  static async getRoleByUserId(db: AppKnex, userId: string): Promise<Role[]> {
    const roles_ids = await db('user_roles').where({ user_id: userId });
    if (!roles_ids) throw new NotFoundError('User has no roles');

    const roles = await db('roles').whereIn('id', roles_ids.map((role) => role.role_id));
    if (!roles) throw new NotFoundError('Roles not found');
    return roles.map(roleFromRow);
  }

  static async setUserRole(db: AppKnex, userId: string, roleId: string): Promise<void> {
    await db('users_roles').insert({ user_id: userId, role_id: roleId });
  }

  static async removeUserRole(db: AppKnex, userId: string, roleId: string): Promise<void> {
    await db('users_roles').where({ user_id: userId, role_id: roleId }).delete();
  }
}