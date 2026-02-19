import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { hashPassword } from '@/lib/utils/password';
import { errorResponseSchema } from '@/schemas/api';
import {
	updateUserOptionsSchema,
	updateUserPayloadSchema,
	updateUserResponseSchema,
} from '@/schemas/user';

export const updateUserRoute: FastifyPluginAsyncZod = async (app) => {
	app.put(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Update user',
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				params: updateUserOptionsSchema,
				body: updateUserPayloadSchema,
				response: {
					200: updateUserResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
					409: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;
			const payload = req.body;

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

			if (payload.email && payload.email !== existingUser[0].email) {
				const emailTaken = await db
					.select()
					.from(users)
					.where(eq(users.email, payload.email))
					.limit(1);

				if (emailTaken.length > 0) {
					return res.status(409).send({
						errors: [
							{
								status: '409',
								title: 'Conflict',
								detail: 'Email already exists',
							},
						],
					});
				}
			}

			if (payload.password) {
				payload.password = await hashPassword(payload.password);
			}

			const updatedUser = await db
				.update(users)
				.set(payload)
				.where(eq(users.id, id))
				.returning();

			const { password: _, ...user } = updatedUser[0];

			return res.status(200).send(user);
		},
	);
};
