import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { deleteUserOptionsSchema } from '@/schemas/user';

export const deleteUserRoute: FastifyPluginAsyncZod = async (app) => {
	app.delete(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Delete user',
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				params: deleteUserOptionsSchema,
				response: {
					204: z.void(),
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;

			const existingUser = await db
				.select()
				.from(users)
				.where(eq(users.id, id))
				.limit(1);

			if (existingUser.length === 0) {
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

			await db.delete(users).where(eq(users.id, id));

			return res.status(204).send();
		},
	);
};
