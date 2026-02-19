import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { findUserOptionsSchema, findUserResponseSchema } from '@/schemas/user';

export const getUserRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get user by ID',
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				params: findUserOptionsSchema,
				response: {
					200: findUserResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;

			const result = await db
				.select()
				.from(users)
				.where(eq(users.id, id))
				.limit(1);

			if (result.length === 0) {
				return res.status(404).send({
					errors: [
						{
							status: '404',
							title: 'Not Found',
							detail: 'User not found',
						},
					],
				});
			}

			const { password: _password, ...user } = result[0];

			return res.status(200).send(user);
		},
	);
};
