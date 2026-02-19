import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { db } from '@/db';
import { categories } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { deleteCategoryOptionsSchema } from '@/schemas/category';

export const deleteCategoryRoute: FastifyPluginAsyncZod = async (app) => {
	app.delete(
		'/:slug',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Delete category (soft delete)',
				tags: ['Categories'],
				security: [{ bearerAuth: [] }],
				params: deleteCategoryOptionsSchema,
				response: {
					204: z.void(),
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { slug } = req.params;

			const existingCategory = await db
				.select()
				.from(categories)
				.where(and(eq(categories.slug, slug), isNull(categories.deletedAt)))
				.limit(1);

			if (existingCategory.length === 0) {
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

			// Soft delete
			await db
				.update(categories)
				.set({ deletedAt: sql`now()` })
				.where(eq(categories.slug, slug));

			return res.status(204).send();
		},
	);
};
