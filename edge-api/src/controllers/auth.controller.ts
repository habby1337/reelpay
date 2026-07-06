import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v7 as uuidv7 } from 'uuid';
import { ensureError, getLogger, NewUser, NotFoundError } from '@habby1337/common';
import { Request, Response } from 'express';
import { UserService } from '../services/user.service';

export const registerUser = async (
	req: Request<unknown, unknown, NewUser>,
	res: Response,
): Promise<void> => {
	const { email, password } = req.body;

	try {
		const hashedPassword = await bcrypt.hash(password, 10);
		const newUser: NewUser = {
			id: uuidv7(),
			email,
			password: hashedPassword,
		};

		await UserService.createUser(req.db, newUser);
	} catch (error) {
		getLogger().error({ message: 'Error registering user', error: error });
		res.status(500).json({ message: 'Internal server error' });
    return;
	}

	res.status(201).json({ message: 'User registered successfully' });
};

export const loginUser = async (
	req: Request<unknown, unknown, unknown, { email: string; password: string }>,
	res: Response,
): Promise<void> => {
	const { email, password } = req.query;

	try {
		const user = await UserService.getUserByEmail(req.db, email);

		const isPasswordValid = await bcrypt.compare(password, user.password);

		if (!isPasswordValid) {
			res.status(400).json({ message: 'Invalid credentials' });
			return;
		}

    const roles = await UserService.getUserRoles(req.db, user.id);

		const token = jwt.sign({ id: user.id, email: user.email, roles: roles.map((role) => role.role) }, process.env.JWT_SECRET!, {
			expiresIn: '1h',
		});

		res.json({ token });
	} catch (error) {
    const err = ensureError(error);
		if (error instanceof NotFoundError) {
			res.status(404).json({ message: 'User not found' });
      return;
		}
		getLogger().error({ message: `Error logging in user: ${err.message}`, error});
		res.status(500).json({ message: 'Internal server error' });
	}
};

export const getUserProfile = async (req: Request, res: Response): Promise<void> => {
	res.json({ email: req.user?.email, roles: req.user?.roles, id: req.user?.id });
};

