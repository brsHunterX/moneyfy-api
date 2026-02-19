import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { status } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	getStatusOptionsSchema,
	getStatusResponseSchema,
} from '@/schemas/status';

export const getStatusRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/:slug',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get status by slug',
				tags: ['Status'],
				security: [{ bearerAuth: [] }],
				params: getStatusOptionsSchema,
				response: {
					200: getStatusResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { slug } = req.params;

			const result = await db
				.select()
				.from(status)
				.where(and(eq(status.slug, slug), isNull(status.deletedAt)))
				.limit(1);

			if (result.length === 0) {
				return res.status(404).send({
					errors: [
						{
							status: '404',
							title: 'Not Found',
							detail: 'Status not found',
						},
					],
				});
			}

			return res.status(200).send(result[0]);
		},
	);
};
