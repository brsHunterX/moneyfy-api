import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';

import { users } from './users';

export const plannings = pgTable(
	'plannings',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => uuidv7()),
		name: text('name').notNull(),
		description: text('description'),
		ownerId: text('owner_id')
			.notNull()
			.references(() => users.id),
		createdAt: timestamp('created_at', { mode: 'string' })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp('updated_at', { mode: 'string' }),
		deletedAt: timestamp('deleted_at', { mode: 'string' }),
	},
	(table) => [
		index('plannings_owner_id_idx').on(table.ownerId),
		index('plannings_deleted_at_idx').on(table.deletedAt),
	],
);
