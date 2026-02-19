import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { categories } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	updateCategoryOptionsSchema,
	updateCategoryPayloadSchema,
	updateCategoryResponseSchema,
} from '@/schemas/category';

export const updateCategoryRoute: FastifyPluginAsyncZod = async (app) => {
	app.put(
		'/:slug',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Update category',
				tags: ['Categories'],
				security: [{ bearerAuth: [] }],
				params: updateCategoryOptionsSchema,
				body: updateCategoryPayloadSchema,
				response: {
					200: updateCategoryResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { slug } = req.params;
			const payload = req.body;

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

			const updateData: Record<string, unknown> = {};

			if (payload.title !== undefined) {
				updateData.title = payload.title;
			}

			if (payload.description !== undefined) {
				updateData.description = payload.description;
			}

			if (payload.color !== undefined) {
				updateData.color = payload.color;
			}

			if (payload.icon !== undefined) {
				updateData.icon = payload.icon;
			}

			updateData.updatedAt = sql`now()`;

			const updatedCategory = await db
				.update(categories)
				.set(updateData)
				.where(and(eq(categories.slug, slug), isNull(categories.deletedAt)))
				.returning();

			return res.status(200).send(updatedCategory[0]);
		},
	);
};
