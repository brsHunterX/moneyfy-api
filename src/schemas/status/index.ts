import { z } from 'zod';

export const statusPublicSchema = z.object({
	slug: z.string(),
	title: z.string(),
	description: z.string().nullable(),
	color: z.string(),
	icon: z.string().nullable(),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

export const statusListResponseSchema = z.array(statusPublicSchema);

export const getStatusOptionsSchema = z.object({
	slug: z.string(),
});

export const getStatusResponseSchema = statusPublicSchema;
