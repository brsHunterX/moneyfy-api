import { z } from 'zod';

const listIncomesOptionsSchema = z.object({
	limit: z.coerce.number().min(1).max(100).default(25).optional(),
	offset: z.coerce.number().min(0).default(0).optional(),
	planningId: z.uuid().optional(),
	year: z.coerce.number().int().min(2000).max(3000).optional(),
	month: z.coerce.number().int().min(1).max(12).optional(),
	sourceSlug: z.string().optional(),
});

const listIncomesResponseSchema = z.object({
	incomes: z.array(
		z.object({
			id: z.uuid(),
			planningId: z.uuid(),
			description: z.string(),
			amount: z.string(),
			sourceSlug: z.string(),
			month: z.coerce.number().int().min(1).max(12),
			year: z.coerce.number().int().min(2000).max(3000),
			createdAt: z.string(),
			updatedAt: z.string().nullable(),
		}),
	),
	total: z.number(),
});

const findIncomeOptionsSchema = z.object({
	id: z.uuid(),
});

const findIncomeResponseSchema = z.object({
	id: z.uuid(),
	planningId: z.uuid(),
	description: z.string(),
	amount: z.string(),
	sourceSlug: z.string(),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

const createIncomePayloadSchema = z.object({
	planningId: z.uuid(),
	description: z.string().min(1).max(500),
	amount: z.coerce.number().positive(),
	sourceSlug: z.string().min(1),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
});

const createIncomeResponseSchema = z.object({
	id: z.uuid(),
	planningId: z.uuid(),
	description: z.string(),
	amount: z.string(),
	sourceSlug: z.string(),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

const updateIncomeOptionsSchema = z.object({
	id: z.uuid(),
});

const updateIncomePayloadSchema = z.object({
	description: z.string().min(1).max(500).optional(),
	amount: z.coerce.number().positive().optional(),
	sourceSlug: z.string().min(1).optional(),
	month: z.coerce.number().int().min(1).max(12).optional(),
	year: z.coerce.number().int().min(2000).max(3000).optional(),
});

const updateIncomeResponseSchema = z.object({
	id: z.uuid(),
	planningId: z.uuid(),
	description: z.string(),
	amount: z.string(),
	sourceSlug: z.string(),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

const deleteIncomeOptionsSchema = z.object({
	id: z.uuid(),
});

export {
	listIncomesOptionsSchema,
	listIncomesResponseSchema,
	findIncomeOptionsSchema,
	findIncomeResponseSchema,
	createIncomePayloadSchema,
	createIncomeResponseSchema,
	updateIncomeOptionsSchema,
	updateIncomePayloadSchema,
	updateIncomeResponseSchema,
	deleteIncomeOptionsSchema,
};
