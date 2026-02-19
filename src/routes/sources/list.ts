import { isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { sources } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { listSourcesResponseSchema } from '@/schemas/source';

export const listSourcesRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'List all sources',
				tags: ['Sources'],
				security: [{ bearerAuth: [] }],
				response: {
					200: listSourcesResponseSchema,
					401: errorResponseSchema,
				},
			},
		},
		async (_, res) => {
			const result = await db
				.select()
				.from(sources)
				.where(isNull(sources.deletedAt));

			return res.status(200).send(result);
		},
	);
};
