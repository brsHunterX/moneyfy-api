import { eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { db } from '@/db';
import { plannings } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { deletePlanningOptionsSchema } from '@/schemas/planning';

export const deleteHardPlanningRoute: FastifyPluginAsyncZod = async (app) => {
	app.delete(
		'/:id/hard',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Delete planning permanently (hard delete)',
				tags: ['Plannings'],
				security: [{ bearerAuth: [] }],
				params: deletePlanningOptionsSchema,
				response: {
					204: z.void(),
					401: errorResponseSchema,
					403: errorResponseSchema,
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

			const userId = req.user.sub;

			const existingPlanning = await db
				.select()
				.from(plannings)
				.where(eq(plannings.id, id))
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

			if (existingPlanning[0].ownerId !== userId) {
				return res.status(403).send({
					errors: [
						{
							status: '403',
							title: 'Forbidden',
							detail: 'Only the owner can delete this planning',
						},
					],
				});
			}

			await db.delete(plannings).where(eq(plannings.id, id));

			return res.status(204).send();
		},
	);
};
