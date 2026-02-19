import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { plannings } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	findPlanningOptionsSchema,
	findPlanningResponseSchema,
} from '@/schemas/planning';

export const getPlanningRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get planning by ID',
				tags: ['Plannings'],
				security: [{ bearerAuth: [] }],
				params: findPlanningOptionsSchema,
				response: {
					200: findPlanningResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { id } = req.params;

			const result = await db
				.select()
				.from(plannings)
				.where(and(eq(plannings.id, id), isNull(plannings.deletedAt)))
				.limit(1);

			if (result.length === 0) {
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

			return res.status(200).send(result[0]);
		},
	);
};
