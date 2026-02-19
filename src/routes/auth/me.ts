import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { getMeResponseSchema } from '@/schemas/auth';

export const getMeRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/me',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get current user',
				tags: ['Auth'],
				security: [{ bearerAuth: [] }],
				response: {
					200: getMeResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			if (!req.user?.sub) {
				return res.status(401).send({
					errors: [
						{
							status: '401',
							title: 'Unauthorized',
							detail: 'User must be authenticated',
						},
					],
				});
			}

			const userId = req.user.sub;

			const result = await db
				.select()
				.from(users)
				.where(eq(users.id, userId))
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
