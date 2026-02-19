import { fastifyJwt } from '@fastify/jwt';
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';

import { env } from '@/env';

type UserForTokens = {
	id: string;
	email: string;
};

const jwt: FastifyPluginAsync = async (app) => {
	await app.register(fastifyJwt, {
		secret: env.JWT_SECRET,
		sign: {
			expiresIn: env.JWT_EXPIRES_IN,
		},
	});

	app.decorate('authenticate', async (request: FastifyRequest) => {
		await request.jwtVerify();
	});
};

export { jwt };
