import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { incomes, plannings } from '@/db/schema';
import {
	listIncomesOptionsSchema,
	listIncomesResponseSchema,
} from '@/schemas/income';

export const listIncomesRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'List all incomes',
				tags: ['Incomes'],
				security: [{ bearerAuth: [] }],
				querystring: listIncomesOptionsSchema,
				response: {
					200: listIncomesResponseSchema,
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
				sourceSlug,
			} = req.query;

			const conditions = [];

			if (planningId) {
				conditions.push(eq(incomes.planningId, planningId));
			}

			if (year) {
				conditions.push(eq(incomes.year, year));
			}

			if (month) {
				conditions.push(eq(incomes.month, month));
			}

			if (sourceSlug) {
				conditions.push(eq(incomes.sourceSlug, sourceSlug));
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
						incomes: [],
						total: 0,
					});
				}
			}

			const allIncomes = await db
				.select()
				.from(incomes)
				.where(conditions.length > 0 ? and(...conditions) : undefined);

			const paginatedIncomes = await db
				.select()
				.from(incomes)
				.where(conditions.length > 0 ? and(...conditions) : undefined)
				.limit(limit)
				.offset(offset);

			return res.status(200).send({
				incomes: paginatedIncomes,
				total: allIncomes.length,
			});
		},
	);
};
