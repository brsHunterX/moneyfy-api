import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { expenses, plannings } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	createExpensePayloadSchema,
	createExpenseResponseSchema,
} from '@/schemas/expense';

export const createExpenseRoute: FastifyPluginAsyncZod = async (app) => {
	app.post(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Create a new expense',
				tags: ['Expenses'],
				security: [{ bearerAuth: [] }],
				body: createExpensePayloadSchema,
				response: {
					201: createExpenseResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const {
				planningId,
				description,
				amount,
				categorySlug,
				statusSlug,
				dueDate,
				paidDate,
				month,
				year,
			} = req.body;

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

			// Verify that the planning exists and belongs to the user
			const planning = await db
				.select()
				.from(plannings)
				.where(and(eq(plannings.id, planningId), isNull(plannings.deletedAt)))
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

			const newExpense = await db
				.insert(expenses)
				.values({
					planningId,
					description,
					amount: amount.toString(),
					categorySlug,
					statusSlug,
					dueDate,
					paidDate: paidDate || null,
					month,
					year,
				})
				.returning();

			return res.status(201).send(newExpense[0]);
		},
	);
};
