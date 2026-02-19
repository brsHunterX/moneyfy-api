import { isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { categories } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { listCategoriesResponseSchema } from '@/schemas/category';

export const listCategoriesRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'List all categories',
				tags: ['Categories'],
				security: [{ bearerAuth: [] }],
				response: {
					200: listCategoriesResponseSchema,
					401: errorResponseSchema,
				},
			},
		},
		async (_, res) => {
			const result = await db
				.select()
				.from(categories)
				.where(isNull(categories.deletedAt));

			return res.status(200).send(result);
		},
	);
};
