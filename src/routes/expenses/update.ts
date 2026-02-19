import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { expenses, plannings } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	updateExpenseOptionsSchema,
	updateExpensePayloadSchema,
	updateExpenseResponseSchema,
} from '@/schemas/expense';

export const updateExpenseRoute: FastifyPluginAsyncZod = async (app) => {
	app.put(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Update expense',
				tags: ['Expenses'],
				security: [{ bearerAuth: [] }],
				params: updateExpenseOptionsSchema,
				body: updateExpensePayloadSchema,
				response: {
					200: updateExpenseResponseSchema,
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

			// Verify that the planning exists and is not deleted
			const planning = await db
				.select()
				.from(plannings)
				.where(
					and(
						eq(plannings.id, existingExpense[0].planningId),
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

			const updateData: {
				description?: string;
				amount?: string;
				categorySlug?: string;
				statusSlug?: string;
				dueDate?: Date;
				paidDate?: Date | null;
				month?: number;
				year?: number;
				updatedAt: ReturnType<typeof sql>;
			} = {};

			if (payload.description !== undefined) {
				updateData.description = payload.description;
			}

			if (payload.amount !== undefined) {
				updateData.amount = payload.amount.toString();
			}

			if (payload.categorySlug !== undefined) {
				updateData.categorySlug = payload.categorySlug;
			}

			if (payload.statusSlug !== undefined) {
				updateData.statusSlug = payload.statusSlug;
			}

			if (payload.dueDate !== undefined) {
				updateData.dueDate = payload.dueDate;
			}

			if (payload.paidDate !== undefined) {
				updateData.paidDate = payload.paidDate;
			}

			if (payload.month !== undefined) {
				updateData.month = payload.month;
			}

			if (payload.year !== undefined) {
				updateData.year = payload.year;
			}

			updateData.updatedAt = sql`now()`;

			const updatedExpense = await db
				.update(expenses)
				.set(updateData)
				.where(eq(expenses.id, id))
				.returning();

			return res.status(200).send(updatedExpense[0]);
		},
	);
};
