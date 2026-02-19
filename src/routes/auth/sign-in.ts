import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { users } from '@/db/schema';
import { env } from '@/env';
import { verifyPassword } from '@/lib/utils/password';
import { errorResponseSchema } from '@/schemas/api';
import { jwtResponseSchema, signInSchema } from '@/schemas/auth';

export const signInRoute: FastifyPluginAsyncZod = async (app) => {
	app.post(
		'/sign-in',
		{
			schema: {
				summary: 'Sign in',
				tags: ['Auth'],
				body: signInSchema,
				response: {
					200: jwtResponseSchema,
					401: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { email, password } = req.body;

			const result = await db
				.select()
				.from(users)
				.where(eq(users.email, email))
				.limit(1);

			if (result.length === 0) {
				return res.status(401).send({
					errors: [
						{
							status: '401',
							title: 'Unauthorized',
							detail: 'Invalid credentials',
						},
					],
				});
			}

			const user = result[0];
			const isValidPassword = await verifyPassword(password, user.password);

			if (!isValidPassword) {
				return res.status(401).send({
					errors: [
						{
							status: '401',
							title: 'Unauthorized',
							detail: 'Invalid credentials',
						},
					],
				});
			}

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
