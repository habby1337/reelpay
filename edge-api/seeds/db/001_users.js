import { v7 as uuidv7 } from 'uuid';

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function seed(knex) {
	const adminRoleId = uuidv7();
	const userRoleId = uuidv7();
	const adminUserId = uuidv7();
	const regularUserId = uuidv7();

	await knex('user_roles').del();
	await knex('users').del();
	await knex('roles').del();

	await knex('roles').insert([
		{ id: adminRoleId, name: 'admin', role: 'admin' },
		{ id: userRoleId, name: 'user', role: 'user' },
	]);

	await knex('users').insert([
		{ id: adminUserId, email: 'admin@example.com', password: 'admin' },
		{ id: regularUserId, email: 'user@example.com', password: 'user' },
	]);

	await knex('user_roles').insert([
		{ user_id: adminUserId, role_id: adminRoleId },
		{ user_id: regularUserId, role_id: userRoleId },
	]);
}
