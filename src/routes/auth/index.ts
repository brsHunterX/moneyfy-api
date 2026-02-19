import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { getMeRoute } from '@/routes/auth/me';
import { signInRoute } from '@/routes/auth/sign-in';
import { signUpRoute } from '@/routes/auth/sign-up';

export const authRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(signInRoute);
	await app.register(signUpRoute);
	await app.register(getMeRoute);
};
