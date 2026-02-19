import { z } from 'zod';

const userSchema = z.object({
	id: z.string().uuid(),
	name: z.string().min(1),
	email: z.string().email().min(1),
	createdAt: z.string(),
});

const listUsersOptionsSchema = z.object({
	limit: z.coerce.number().min(1).max(100).default(25).optional(),
	offset: z.coerce.number().min(0).default(0).optional(),
});

const listUsersResponseSchema = z.object({
	users: z.array(userSchema),
	total: z.number(),
});

const findUserOptionsSchema = z.object({
	id: z.string().uuid(),
});

const findUserResponseSchema = userSchema;

const createUserPayloadSchema = z.object({
	name: z.string().min(1),
	email: z.string().email().min(1),
	password: z.string().min(6),
});

const createUserResponseSchema = userSchema;

const updateUserOptionsSchema = z.object({
	id: z.string().uuid(),
});

const updateUserPayloadSchema = z.object({
	email: z.string().email().min(1).optional(),
	password: z.string().min(6).optional(),
	name: z.string().min(1).optional(),
});

const updateUserResponseSchema = userSchema;

const deleteUserOptionsSchema = z.object({
	id: z.string().uuid(),
});

export {
	userSchema,
	listUsersOptionsSchema,
	listUsersResponseSchema,
	findUserOptionsSchema,
	findUserResponseSchema,
	createUserPayloadSchema,
	createUserResponseSchema,
	updateUserOptionsSchema,
	updateUserPayloadSchema,
	updateUserResponseSchema,
	deleteUserOptionsSchema,
};
