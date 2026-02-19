import {
	bigint,
	index,
	integer,
	pgTable,
	text,
	timestamp,
} from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';

import { plannings } from './plannings';
import { sources } from './sources';

export const incomes = pgTable(
	'incomes',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => uuidv7()),
		planningId: text('planning_id')
			.notNull()
			.references(() => plannings.id),
		description: text('description').notNull(),
		amount: bigint('amount', { mode: 'number' }).notNull(),
		sourceSlug: text('source_slug')
			.notNull()
			.references(() => sources.slug),
		month: integer('month').notNull(),
		year: integer('year').notNull(),
		createdAt: timestamp('created_at', { mode: 'string' })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp('updated_at', { mode: 'string' }),
	},
	(table) => [
		index('incomes_planning_id_idx').on(table.planningId),
		index('incomes_planning_id_year_month_idx').on(
			table.planningId,
			table.year,
			table.month,
		),
		index('incomes_source_slug_idx').on(table.sourceSlug),
	],
);
