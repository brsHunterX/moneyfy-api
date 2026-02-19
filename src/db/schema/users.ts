import { pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';

export const users = pgTable(
	'users',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => uuidv7()),
		email: text('email').notNull(),
		name: text('name').notNull(),
		password: text('password').notNull(),
		createdAt: timestamp('created_at', { mode: 'string' })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp('updated_at', { mode: 'string' }),
		deletedAt: timestamp('deleted_at', { mode: 'string' }),
	},
	(table) => [uniqueIndex('users_email_unique').on(table.email)],
);
