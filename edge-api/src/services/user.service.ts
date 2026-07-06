import { AppKnex, NotFoundError, User } from "@habby1337/common";
import { UserModel } from "../models/user.model";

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
}