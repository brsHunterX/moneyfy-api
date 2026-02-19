import z from 'zod';

const schema = z.object({
	PORT: z.coerce.number().default(3000),
	NODE_ENV: z.enum(['development', 'production']).default('development'),
	DATABASE_URL: z.url(),
	JWT_SECRET: z.string().min(32),
	JWT_EXPIRES_IN: z.string().default('15m'),
	JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
});

export const env = schema.parse(process.env);
