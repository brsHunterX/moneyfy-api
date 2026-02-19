import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { sources } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	getSourceOptionsSchema,
	getSourceResponseSchema,
} from '@/schemas/source';

export const getSourceRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/:slug',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get source by slug',
				tags: ['Sources'],
				security: [{ bearerAuth: [] }],
				params: getSourceOptionsSchema,
				response: {
					200: getSourceResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { slug } = req.params;

			const result = await db
				.select()
				.from(sources)
				.where(and(eq(sources.slug, slug), isNull(sources.deletedAt)))
				.limit(1);

			if (result.length === 0) {
				return res.status(404).send({
					errors: [
						{
							status: '404',
							title: 'Not Found',
							detail: 'Source not found',
						},
					],
				});
			}

			return res.status(200).send(result[0]);
		},
	);
};
