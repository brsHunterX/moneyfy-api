import { isNull } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { db } from '@/db';
import { status } from '@/db/schema';
import { errorResponseSchema } from '@/schemas/api';
import { statusListResponseSchema } from '@/schemas/status';

export const listStatusRoute: FastifyPluginAsyncZod = async (app) => {
	app.get(
		'/',
		{
			preHandler: [app.authenticate],
			schema: {
				summary: 'List all status',
				tags: ['Status'],
				security: [{ bearerAuth: [] }],
				response: {
					200: statusListResponseSchema,
					401: errorResponseSchema,
				},
			},
		},
		async (_, res) => {
			const result = await db
				.select()
				.from(status)
				.where(isNull(status.deletedAt));

			return res.status(200).send(result);
		},
	);
};
