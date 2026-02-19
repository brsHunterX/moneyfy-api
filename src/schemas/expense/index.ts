import { z } from 'zod';

const listExpensesOptionsSchema = z.object({
	limit: z.coerce.number().min(1).max(100).default(25).optional(),
	offset: z.coerce.number().min(0).default(0).optional(),
	planningId: z.uuid().optional(),
	categorySlug: z.string().optional(),
	statusSlug: z.string().optional(),
	year: z.coerce.number().int().min(2000).max(3000).optional(),
	month: z.coerce.number().int().min(1).max(12).optional(),
});

const listExpensesResponseSchema = z.object({
	expenses: z.array(
		z.object({
			id: z.uuid(),
			planningId: z.uuid(),
			description: z.string(),
			amount: z.string(),
			categorySlug: z.string(),
			statusSlug: z.string(),
			dueDate: z.string(),
			paidDate: z.string().nullable(),
			month: z.coerce.number().int().min(1).max(12),
			year: z.coerce.number().int().min(2000).max(3000),
			createdAt: z.string(),
			updatedAt: z.string().nullable(),
		}),
	),
	total: z.number(),
});

const findExpenseOptionsSchema = z.object({
	id: z.uuid(),
});

const findExpenseResponseSchema = z.object({
	id: z.uuid(),
	planningId: z.uuid(),
	description: z.string(),
	amount: z.string(),
	categorySlug: z.string(),
	statusSlug: z.string(),
	dueDate: z.string(),
	paidDate: z.string().nullable(),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

const createExpensePayloadSchema = z.object({
	planningId: z.uuid(),
	description: z.string().min(1).max(500),
	amount: z.coerce.number().positive(),
	categorySlug: z.string().min(1),
	statusSlug: z.string().min(1),
	dueDate: z.string(),
	paidDate: z.string().optional(),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
});

const createExpenseResponseSchema = z.object({
	id: z.uuid(),
	planningId: z.uuid(),
	description: z.string(),
	amount: z.string(),
	categorySlug: z.string(),
	statusSlug: z.string(),
	dueDate: z.string(),
	paidDate: z.string().nullable(),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

const updateExpenseOptionsSchema = z.object({
	id: z.uuid(),
});

const updateExpensePayloadSchema = z.object({
	description: z.string().min(1).max(500).optional(),
	amount: z.coerce.number().positive().optional(),
	categorySlug: z.string().min(1).optional(),
	statusSlug: z.string().min(1).optional(),
	dueDate: z.string().optional(),
	paidDate: z.string().nullable().optional(),
	month: z.coerce.number().int().min(1).max(12).optional(),
	year: z.coerce.number().int().min(2000).max(3000).optional(),
});

const updateExpenseResponseSchema = z.object({
	id: z.uuid(),
	planningId: z.uuid(),
	description: z.string(),
	amount: z.string(),
	categorySlug: z.string(),
	statusSlug: z.string(),
	dueDate: z.string(),
	paidDate: z.string().nullable(),
	month: z.coerce.number().int().min(1).max(12),
	year: z.coerce.number().int().min(2000).max(3000),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

const deleteExpenseOptionsSchema = z.object({
	id: z.uuid(),
});

export {
	listExpensesOptionsSchema,
	listExpensesResponseSchema,
	findExpenseOptionsSchema,
	findExpenseResponseSchema,
	createExpensePayloadSchema,
	createExpenseResponseSchema,
	updateExpenseOptionsSchema,
	updateExpensePayloadSchema,
	updateExpenseResponseSchema,
	deleteExpenseOptionsSchema,
};
