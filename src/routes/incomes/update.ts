import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { incomes, plannings } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	updateIncomeOptionsSchema,
	updateIncomePayloadSchema,
	updateIncomeResponseSchema,
} from '@/schemas/income';

export const updateIncomeRoute: FastifyPluginAsyncZod = async (app) => {
	app.put(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Update income',
				tags: ['Incomes'],
				security: [{ bearerAuth: [] }],
				params: updateIncomeOptionsSchema,
				body: updateIncomePayloadSchema,
				response: {
					200: updateIncomeResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;
			const payload = req.body;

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

			// Verify that the planning exists and is not deleted
			const planning = await db
				.select()
				.from(plannings)
				.where(
					and(
						eq(plannings.id, existingIncome[0].planningId),
						isNull(plannings.deletedAt),
					),
				)
				.limit(1);

			if (planning.length === 0) {
				return res.status(404).send({
					errors: [
						{
							status: '404',
							title: 'Not Found',
							detail: 'Planning not found',
						},
					],
				});
			}

			const updateData: any = {};

			if (payload.description !== undefined) {
				updateData.description = payload.description;
			}

			if (payload.amount !== undefined) {
				updateData.amount = payload.amount.toString();
			}

			if (payload.sourceSlug !== undefined) {
				updateData.sourceSlug = payload.sourceSlug;
			}

			if (payload.month !== undefined) {
				updateData.month = payload.month;
			}

			if (payload.year !== undefined) {
				updateData.year = payload.year;
			}

			updateData.updatedAt = sql`now()`;

			const updatedIncome = await db
				.update(incomes)
				.set(updateData)
				.where(eq(incomes.id, id))
				.returning();

			return res.status(200).send(updatedIncome[0]);
		},
	);
};
