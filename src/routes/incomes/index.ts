import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { createIncomeRoute } from './create';
import { deleteIncomeRoute } from './delete';
import { getIncomeRoute } from './get';
import { listIncomesRoute } from './list';
import { updateIncomeRoute } from './update';

export const incomesRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(listIncomesRoute);
	await app.register(getIncomeRoute);
	await app.register(createIncomeRoute);
	await app.register(updateIncomeRoute);
	await app.register(deleteIncomeRoute);
};
