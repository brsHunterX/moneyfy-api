import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { db } from '@/db';
import { expenses } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { deleteExpenseOptionsSchema } from '@/schemas/expense';

export const deleteExpenseRoute: FastifyPluginAsyncZod = async (app) => {
	app.delete(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Delete expense',
				tags: ['Expenses'],
				security: [{ bearerAuth: [] }],
				params: deleteExpenseOptionsSchema,
				response: {
					204: z.void(),
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;

			if (!req.user?.sub) {
				return res.status(401).send({
					errors: [
						{
							status: '401',
							title: 'Unauthorized',
							detail: 'User must be authenticated',
						},
					],
				});
			}

			const existingExpense = await db
				.select()
				.from(expenses)
				.where(eq(expenses.id, id))
				.limit(1);

			if (existingExpense.length === 0) {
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

			await db.delete(expenses).where(eq(expenses.id, id));

			return res.status(204).send();
		},
	);
};
