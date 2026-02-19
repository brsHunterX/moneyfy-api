import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { getSourceRoute } from './get';
import { listSourcesRoute } from './list';

export const sourcesRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(listSourcesRoute);
	await app.register(getSourceRoute);
};
