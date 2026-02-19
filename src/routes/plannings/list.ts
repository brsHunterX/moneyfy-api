import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { plannings } from '@/db/schema';
import {
	listPlanningsOptionsSchema,
	listPlanningsResponseSchema,
} from '@/schemas/planning';

export const listPlanningsRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'List all plannings',
				tags: ['Plannings'],
				security: [{ bearerAuth: [] }],
				querystring: listPlanningsOptionsSchema,
				response: {
					200: listPlanningsResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { limit = 25, offset = 0, ownerId } = req.query;

			const conditions = [isNull(plannings.deletedAt)];

			// If ownerId is provided in query, use it (allows filtering by specific user)
			// Otherwise, filter by authenticated user
			const finalOwnerId = ownerId || req.user?.sub;

			if (finalOwnerId) {
				conditions.push(eq(plannings.ownerId, finalOwnerId));
			}

			const allPlannings = await db
				.select()
				.from(plannings)
				.where(and(...conditions));

			const paginatedPlannings = await db
				.select()
				.from(plannings)
				.where(and(...conditions))
				.limit(limit)
				.offset(offset);

			return res.status(200).send({
				plannings: paginatedPlannings,
				total: allPlannings.length,
			});
		},
	);
};
