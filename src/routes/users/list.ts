import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	listUsersOptionsSchema,
	listUsersResponseSchema,
} from '@/schemas/user';

export const listUsersRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'List all users',
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				querystring: listUsersOptionsSchema,
				response: {
					200: listUsersResponseSchema,
					401: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { limit = 25, offset = 0 } = req.query;

			const allUsers = await db.select().from(users);
			const paginatedUsers = await db
				.select()
				.from(users)
				.limit(limit)
				.offset(offset);

			return res.status(200).send({
				users: paginatedUsers.map(({ password, ...user }) => user),
				total: allUsers.length,
			});
		},
	);
};
