import { z } from 'zod';

const errorObjectSchema = z.object({
	status: z.string(),
	title: z.string().optional(),
	detail: z.string(),
	source: z
		.object({
			pointer: z.string().optional(),
		})
		.optional(),
});

const errorResponseSchema = z.object({
	errors: z.array(errorObjectSchema),
});

export { errorObjectSchema, errorResponseSchema };
