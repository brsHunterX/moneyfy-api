import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { createExpenseRoute } from './create';
import { deleteExpenseRoute } from './delete';
import { getExpenseRoute } from './get';
import { listExpensesRoute } from './list';
import { updateExpenseRoute } from './update';

export const expensesRoute: FastifyPluginAsyncZod = async (app) => {
	await app.register(listExpensesRoute);
	await app.register(getExpenseRoute);
	await app.register(createExpenseRoute);
	await app.register(updateExpenseRoute);
	await app.register(deleteExpenseRoute);
};
