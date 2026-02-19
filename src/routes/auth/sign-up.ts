import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import z from 'zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { env } from '@/env';
import { hashPassword } from '@/lib/utils/password';
import { errorResponseSchema } from '@/schemas/api';
import { jwtResponseSchema, signUpSchema } from '@/schemas/auth';

export const signUpRoute: FastifyPluginAsyncZod = async (app) => {
	app.post(
		'/sign-up',
		{
			schema: {
				summary: 'Sign up',
				tags: ['Auth'],
				body: signUpSchema,
				response: {
					200: jwtResponseSchema,
					409: errorResponseSchema,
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

			const tokenData = {
				sub: user.id,
				email: user.email,
				type: 'access',
			};

			const accessToken = await app.jwt.sign(tokenData, {
				expiresIn: env.JWT_EXPIRES_IN,
			});

			const refreshToken = await app.jwt.sign(tokenData, {
				expiresIn: env.JWT_REFRESH_EXPIRES_IN,
			});

			return res.status(200).send({
				access_token: accessToken,
				refresh_token: refreshToken,
			});
		},
	);
};
