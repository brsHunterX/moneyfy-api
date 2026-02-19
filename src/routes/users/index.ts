import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { createUserRoute } from './create';
import { deleteUserRoute } from './delete';
import { getUserRoute } from './get';
import { listUsersRoute } from './list';
import { updateUserRoute } from './update';

export const usersRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(listUsersRoute);
	await app.register(getUserRoute);
	await app.register(createUserRoute);
	await app.register(updateUserRoute);
	await app.register(deleteUserRoute);
};
