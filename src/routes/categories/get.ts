import { and, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { categories } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	getCategoryOptionsSchema,
	getCategoryResponseSchema,
} from '@/schemas/category';

export const getCategoryRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/:slug',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Get category by slug',
				tags: ['Categories'],
				security: [{ bearerAuth: [] }],
				params: getCategoryOptionsSchema,
				response: {
					200: getCategoryResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { slug } = req.params;

			const result = await db
				.select()
				.from(categories)
				.where(and(eq(categories.slug, slug), isNull(categories.deletedAt)))
				.limit(1);

			if (result.length === 0) {
				return res.status(404).send({
					errors: [
						{
							status: '404',
							title: 'Not Found',
							detail: 'Category not found',
						},
					],
				});
			}

			return res.status(200).send(result[0]);
		},
	);
};
