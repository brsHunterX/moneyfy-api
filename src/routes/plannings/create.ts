import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { plannings } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	createPlanningPayloadSchema,
	createPlanningResponseSchema,
} from '@/schemas/planning';

export const createPlanningRoute: FastifyPluginAsyncZod = async (app) => {
	app.post(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Create a new planning',
				tags: ['Plannings'],
				security: [{ bearerAuth: [] }],
				body: createPlanningPayloadSchema,
				response: {
					201: createPlanningResponseSchema,
					401: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { name, description } = req.body;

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

			const ownerId = req.user.sub;

			const newPlanning = await db
				.insert(plannings)
				.values({
					name,
					description: description ?? null,
					ownerId,
				})
				.returning();

			return res.status(201).send(newPlanning[0]);
		},
	);
};
