import { eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { categories } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import {
	createCategoryPayloadSchema,
	createCategoryResponseSchema,
} from '@/schemas/category';

export const createCategoryRoute: FastifyPluginAsyncZod = async (app) => {
	app.post(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'Create a new category',
				tags: ['Categories'],
				security: [{ bearerAuth: [] }],
				body: createCategoryPayloadSchema,
				response: {
					201: createCategoryResponseSchema,
					401: errorResponseSchema,
					409: errorResponseSchema,
				},
			},
		},
		async (req, res) => {
			const { slug, ...rest } = req.body;

			const existingCategory = await db
				.select()
				.from(categories)
				.where(eq(categories.slug, slug))
				.limit(1);

			if (existingCategory.length > 0) {
				return res.status(409).send({
					errors: [
						{
							status: '409',
							title: 'Conflict',
							detail: 'Category with this slug already exists',
						},
					],
				});
			}

			const newCategory = await db
				.insert(categories)
				.values({
					slug,
					...rest,
				})
				.returning();

			return res.status(201).send(newCategory[0]);
		},
	);
};
