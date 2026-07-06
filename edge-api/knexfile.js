/* eslint-disable no-undef */
import path from 'path';
import dotenv from 'dotenv';
import { checkDbEnvShared } from '@habby1337/common';

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

/** @type {import('knex').Knex.Config} */
export default {
	client: 'mysql2',
	 
	connection: checkDbEnvShared(process.env),
	pool: { min: 0, max: 10 },
	seeds: {
		directory: './seeds/db',
		loadExtensions: ['.js'],
	},
};
