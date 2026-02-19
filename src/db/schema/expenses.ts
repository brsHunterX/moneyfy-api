import {
	bigint,
	index,
	integer,
	pgTable,
	text,
	timestamp,
} from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';

import { categories } from './categories';
import { plannings } from './plannings';
import { status } from './status';

export const expenses = pgTable(
	'expenses',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => uuidv7()),
		planningId: text('planning_id')
			.notNull()
			.references(() => plannings.id),
		description: text('description').notNull(),
		amount: bigint('amount', { mode: 'number' }).notNull(),
		categorySlug: text('category_slug')
			.notNull()
			.references(() => categories.slug),
		statusSlug: text('status_slug')
			.notNull()
			.references(() => status.slug),
		dueDate: timestamp('due_date', { mode: 'string' }).notNull(),
		paidDate: timestamp('paid_date', { mode: 'string' }),
		month: integer('month').notNull(),
		year: integer('year').notNull(),
		createdAt: timestamp('created_at', { mode: 'string' })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp('updated_at', { mode: 'string' }),
	},
	(table) => [
		index('expenses_planning_id_idx').on(table.planningId),
		index('expenses_planning_id_year_month_idx').on(
			table.planningId,
			table.year,
			table.month,
		),
		index('expenses_planning_id_status_slug_idx').on(
			table.planningId,
			table.statusSlug,
		),
		index('expenses_category_slug_idx').on(table.categorySlug),
		index('expenses_status_slug_idx').on(table.statusSlug),
	],
);
