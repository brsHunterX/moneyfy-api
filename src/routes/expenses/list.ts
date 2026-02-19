import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { expenses, plannings } from '@/db/schema';
import {
	listExpensesOptionsSchema,
	listExpensesResponseSchema,
} from '@/schemas/expense';

export const listExpensesRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'List all expenses',
				tags: ['Expenses'],
				security: [{ bearerAuth: [] }],
				querystring: listExpensesOptionsSchema,
				response: {
					200: listExpensesResponseSchema,
				},
			},
		},
		async (req, res) => {
			const {
				limit = 25,
				offset = 0,
				planningId,
				year,
				month,
				categorySlug,
				statusSlug,
			} = req.query;

			const conditions = [];

			if (planningId) {
				conditions.push(eq(expenses.planningId, planningId));
			}

			if (year) {
				conditions.push(eq(expenses.year, year));
			}

			if (month) {
				conditions.push(eq(expenses.month, month));
			}

			if (categorySlug) {
				conditions.push(eq(expenses.categorySlug, categorySlug));
			}

			if (statusSlug) {
				conditions.push(eq(expenses.statusSlug, statusSlug));
			}

			// If planningId is provided, verify it exists and is not deleted
			if (planningId) {
				const planning = await db
					.select()
					.from(plannings)
					.where(and(eq(plannings.id, planningId), isNull(plannings.deletedAt)))
					.limit(1);

				if (planning.length === 0) {
					return res.status(200).send({
						expenses: [],
						total: 0,
					});
				}
			}

			const allExpenses = await db
				.select()
				.from(expenses)
				.where(conditions.length > 0 ? and(...conditions) : undefined);

			const paginatedExpenses = await db
				.select()
				.from(expenses)
				.where(conditions.length > 0 ? and(...conditions) : undefined)
				.limit(limit)
				.offset(offset);

			return res.status(200).send({
				expenses: paginatedExpenses,
				total: allExpenses.length,
			});
		},
	);
};
