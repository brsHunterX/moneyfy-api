import { z } from 'zod';

const jwtResponseSchema = z.object({
	access_token: z.string(),
	refresh_token: z.string(),
});

const signInSchema = z.object({
	email: z.email(),
	password: z.string().min(6),
});

const signUpSchema = z.object({
	email: z.email(),
	password: z.string().min(6),
	name: z.string().min(1),
});

const getMeResponseSchema = z.object({
	id: z.string().uuid(),
	name: z.string().min(1),
	email: z.string().email().min(1),
	createdAt: z.string(),
	updatedAt: z.string().nullable(),
	deletedAt: z.string().nullable(),
});

export { signInSchema, signUpSchema, jwtResponseSchema, getMeResponseSchema };
