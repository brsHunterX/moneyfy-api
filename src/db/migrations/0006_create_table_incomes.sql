CREATE TABLE "incomes" (
	"id" text PRIMARY KEY NOT NULL,
	"planning_id" text NOT NULL,
	"description" text NOT NULL,
	"amount" bigint NOT NULL,
	"source_slug" text NOT NULL,
	"month" integer NOT NULL,
	"year" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
	"updated_at" timestamp,
);
--> statement-breakpoint
ALTER TABLE "incomes" ADD CONSTRAINT "incomes_planning_id_plannings_id_fk" FOREIGN KEY ("planning_id") REFERENCES "public"."plannings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incomes" ADD CONSTRAINT "incomes_source_slug_sources_slug_fk" FOREIGN KEY ("source_slug") REFERENCES "public"."sources"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "incomes_planning_id_idx" ON "incomes" USING btree ("planning_id");--> statement-breakpoint
CREATE INDEX "incomes_planning_id_year_month_idx" ON "incomes" USING btree ("planning_id","year","month");--> statement-breakpoint
CREATE INDEX "incomes_source_slug_idx" ON "incomes" USING btree ("source_slug");