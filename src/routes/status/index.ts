import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { getStatusRoute } from './get';
import { listStatusRoute } from './list';

export const statusRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(listStatusRoute);
	await app.register(getStatusRoute);
};
