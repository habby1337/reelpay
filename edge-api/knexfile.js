const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const { checkDbEnvShared } = require('@habby1337/common');

/** @type {import('knex').Knex.Config} */
module.exports = {
	client: 'mysql2',
	connection: checkDbEnvShared(process.env),
	pool: { min: 0, max: 10 },
	seeds: {
		directory: './seeds/db',
		loadExtensions: ['.js'],
	},
};
