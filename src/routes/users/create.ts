import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { hashPassword } from '@/lib/utils/password';
import { errorResponseSchema } from '@/schemas/api';
import { createUserPayloadSchema, userSchema } from '@/schemas/user';

export const createUserRoute: FastifyPluginAsyncZod = async (app) => {
	app.post(
		'/',
		{
			schema: {
				summary: 'Create a new user',
				tags: ['Users'],
				body: createUserPayloadSchema,
				response: {
					201: userSchema,
					409: errorResponseSchema,
					400: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { email, password, ...rest } = req.body;

			const existingUser = await db
				.select()
				.from(users)
				.where(eq(users.email, email))
				.limit(1);

			if (existingUser.length > 0) {
				return res.status(409).send({
					errors: [
						{
							status: '409',
							title: 'Conflict',
							detail: 'User already exists',
						},
					],
				});
			}

			const hashedPassword = await hashPassword(password);

			const newUser = await db
				.insert(users)
				.values({
					email,
					password: hashedPassword,
					...rest,
				})
				.returning();

			const { password: _, ...user } = newUser[0];

			return res.status(201).send(user);
		},
	);
};
