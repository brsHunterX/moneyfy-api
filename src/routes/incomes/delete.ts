import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { db } from '@/db';
import { incomes } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { deleteIncomeOptionsSchema } from '@/schemas/income';

export const deleteIncomeRoute: FastifyPluginAsyncZod = async (app) => {
	app.delete(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Delete income',
				tags: ['Incomes'],
				security: [{ bearerAuth: [] }],
				params: deleteIncomeOptionsSchema,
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

			const existingIncome = await db
				.select()
				.from(incomes)
				.where(eq(incomes.id, id))
				.limit(1);

			if (existingIncome.length === 0) {
				return res.status(404).send({
					errors: [
						{
							status: '404',
							title: 'Not Found',
							detail: 'Income not found',
						},
					],
				});
			}

			await db.delete(incomes).where(eq(incomes.id, id));

			return res.status(204).send();
		},
	);
};
