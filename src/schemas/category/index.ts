import { z } from 'zod';

export const listCategoriesResponseSchema = z.array(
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

export const getCategoryOptionsSchema = z.object({
	slug: z.string(),
});

export const getCategoryResponseSchema = z.object({
	slug: z.string(),
	title: z.string(),
	description: z.string().nullable(),
	color: z.string(),
	icon: z.string().nullable(),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
	deletedAt: z.string().nullable(),
});

export const createCategoryPayloadSchema = z.object({
	slug: z.string().min(1),
	title: z.string().min(1),
	description: z.string().nullable().optional(),
	color: z.string().min(1),
	icon: z.string().nullable().optional(),
});

export const createCategoryResponseSchema = getCategoryResponseSchema;

export const updateCategoryOptionsSchema = z.object({
	slug: z.string(),
});

export const updateCategoryPayloadSchema = z.object({
	title: z.string().min(1).optional(),
	description: z.string().nullable().optional(),
	color: z.string().min(1).optional(),
	icon: z.string().nullable().optional(),
});

export const updateCategoryResponseSchema = getCategoryResponseSchema;

export const deleteCategoryOptionsSchema = z.object({
	slug: z.string(),
});
