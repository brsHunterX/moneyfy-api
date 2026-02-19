import { z } from 'zod';

export const listSourcesResponseSchema = z.array(
	z.object({
		slug: z.string(),
		title: z.string(),
		description: z.string().nullable(),
		color: z.string(),
		icon: z.string().nullable(),
		createdAt: z.string(),
		updatedAt: z.string().nullable(),
		deletedAt: z.string().nullable(),
	}),
);

export const getSourceOptionsSchema = z.object({
	slug: z.string(),
});

export const getSourceResponseSchema = z.object({
	slug: z.string(),
	title: z.string(),
	description: z.string().nullable(),
	color: z.string(),
	icon: z.string().nullable(),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
	deletedAt: z.string().nullable(),
});
