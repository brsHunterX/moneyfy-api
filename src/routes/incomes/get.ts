import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { incomes } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	findIncomeOptionsSchema,
	findIncomeResponseSchema,
} from '@/schemas/income';

export const getIncomeRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get income by ID',
				tags: ['Incomes'],
				security: [{ bearerAuth: [] }],
				params: findIncomeOptionsSchema,
				response: {
					200: findIncomeResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;

			const result = await db
				.select()
				.from(incomes)
				.where(eq(incomes.id, id))
				.limit(1);

			if (result.length === 0) {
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

			return res.status(200).send(result[0]);
		},
	);
};
