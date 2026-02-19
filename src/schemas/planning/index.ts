import { z } from 'zod';

const planningPublicSchema = z.object({
	id: z.string(),
	name: z.string(),
	description: z.string().nullable(),
	ownerId: z.string(),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
});

const listPlanningsOptionsSchema = z.object({
	limit: z.coerce.number().min(1).max(100).default(25).optional(),
	offset: z.coerce.number().min(0).default(0).optional(),
	ownerId: z.string().uuid().optional(),
});

const listPlanningsResponseSchema = z.object({
	plannings: z.array(planningPublicSchema),
	total: z.number(),
});

const findPlanningOptionsSchema = z.object({
	id: z.string().uuid(),
});

const findPlanningResponseSchema = planningPublicSchema;

const createPlanningPayloadSchema = z.object({
	name: z.string().min(1),
	description: z.string().nullable().optional(),
});

const createPlanningResponseSchema = planningPublicSchema;

const updatePlanningOptionsSchema = z.object({
	id: z.string().uuid(),
});

const updatePlanningPayloadSchema = z.object({
	name: z.string().min(1).optional(),
	description: z.string().nullable().optional(),
});

const updatePlanningResponseSchema = planningPublicSchema;

const deletePlanningOptionsSchema = z.object({
	id: z.string().uuid(),
});

export {
	listPlanningsOptionsSchema,
	listPlanningsResponseSchema,
	findPlanningOptionsSchema,
	findPlanningResponseSchema,
	createPlanningPayloadSchema,
	createPlanningResponseSchema,
	updatePlanningOptionsSchema,
	updatePlanningPayloadSchema,
	updatePlanningResponseSchema,
	deletePlanningOptionsSchema,
};
