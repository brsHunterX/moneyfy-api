import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const status = pgTable(
	'status',
	{
		slug: text('slug').primaryKey(),
		title: text('title').notNull(),
		description: text('description'),
		color: text('color').notNull(),
		icon: text('icon'),
		createdAt: timestamp('created_at', { mode: 'string' })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp('updated_at', { mode: 'string' }),
		deletedAt: timestamp('deleted_at', { mode: 'string' }),
	},
	(table) => [index('status_deleted_at_idx').on(table.deletedAt)],
);
