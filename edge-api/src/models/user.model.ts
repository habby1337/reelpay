import { NotFoundError, userFromRow, type AppKnex, type User } from '@habby1337/common';

export class UserModel {
	static async createUser(db: AppKnex, user: Omit<User, 'roles'>): Promise<void> {
		await db('users').insert(user);
	}

	static async getUserByEmail(db: AppKnex, email: string): Promise<User> {
		const row = await db('users').where({ email }).first();
		if (!row) throw new NotFoundError('User not found');
		return userFromRow(row);
	}

	static async getUserById(db: AppKnex, userId: string): Promise<User> {
		const row = await db('users').where({ id: userId }).first().except('password');
		if (!row) throw new NotFoundError('User not found');
		return userFromRow(row);
	}
}
