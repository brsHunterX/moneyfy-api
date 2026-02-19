import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { expenses } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	findExpenseOptionsSchema,
	findExpenseResponseSchema,
} from '@/schemas/expense';

export const getExpenseRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get expense by ID',
				tags: ['Expenses'],
				security: [{ bearerAuth: [] }],
				params: findExpenseOptionsSchema,
				response: {
					200: findExpenseResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;

			const result = await db
				.select()
				.from(expenses)
				.where(eq(expenses.id, id))
				.limit(1);

			if (result.length === 0) {
				return res.status(404).send({
					errors: [
						{
							status: '404',
							title: 'Not Found',
							detail: 'Expense not found',
						},
					],
				});
			}

			return res.status(200).send(result[0]);
		},
	);
};
