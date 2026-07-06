import { v7 as uuidv7 } from 'uuid';
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
	// Deletes ALL existing entries
	await knex('users').del();
	await knex('users').insert([
		{ id: uuidv7(), email: 'admin@example.com', password: 'admin' },
		{ id: uuidv7(), email: 'user@example.com', password: 'user' },
	]);
};
