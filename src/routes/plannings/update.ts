import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { plannings } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	updatePlanningOptionsSchema,
	updatePlanningPayloadSchema,
	updatePlanningResponseSchema,
} from '@/schemas/planning';

export const updatePlanningRoute: FastifyPluginAsyncZod = async (app) => {
	app.put(
		'/:id',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Update planning',
				tags: ['Plannings'],
				security: [{ bearerAuth: [] }],
				params: updatePlanningOptionsSchema,
				body: updatePlanningPayloadSchema,
				response: {
					200: updatePlanningResponseSchema,
					401: errorResponseSchema,
					403: errorResponseSchema,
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

			const userId = req.user.sub;

			const existingPlanning = await db
				.select()
				.from(plannings)
				.where(and(eq(plannings.id, id), isNull(plannings.deletedAt)))
				.limit(1);

			if (existingPlanning.length === 0) {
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

			// Only the owner can update
			if (existingPlanning[0].ownerId !== userId) {
				return res.status(403).send({
					errors: [
						{
							status: '403',
							title: 'Forbidden',
							detail: 'Only the owner can update this planning',
						},
					],
				});
			}

			const updateData: any = {};

			if (payload.name !== undefined) {
				updateData.name = payload.name;
			}

			if (payload.description !== undefined) {
				updateData.description = payload.description;
			}

			updateData.updatedAt = sql`now()`;

			const updatedPlanning = await db
				.update(plannings)
				.set(updateData)
				.where(and(eq(plannings.id, id), isNull(plannings.deletedAt)))
				.returning();

			return res.status(200).send(updatedPlanning[0]);
		},
	);
};
