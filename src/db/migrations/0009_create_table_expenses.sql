CREATE TABLE "expenses" (
	"id" text PRIMARY KEY NOT NULL,
	"planning_id" text NOT NULL,
	"description" text NOT NULL,
	"amount" bigint NOT NULL,
	"category_slug" text NOT NULL,
	"status_slug" text NOT NULL,
	"due_date" timestamp NOT NULL,
	"paid_date" timestamp,
	"month" integer NOT NULL,
	"year" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
	"updated_at" timestamp,
);
--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_planning_id_plannings_id_fk" FOREIGN KEY ("planning_id") REFERENCES "public"."plannings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_category_slug_categories_slug_fk" FOREIGN KEY ("category_slug") REFERENCES "public"."categories"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_status_slug_status_slug_fk" FOREIGN KEY ("status_slug") REFERENCES "public"."status"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "expenses_planning_id_idx" ON "expenses" USING btree ("planning_id");--> statement-breakpoint
CREATE INDEX "expenses_planning_id_year_month_idx" ON "expenses" USING btree ("planning_id","year","month");--> statement-breakpoint
CREATE INDEX "expenses_planning_id_status_slug_idx" ON "expenses" USING btree ("planning_id","status_slug");--> statement-breakpoint
CREATE INDEX "expenses_category_slug_idx" ON "expenses" USING btree ("category_slug");--> statement-breakpoint
CREATE INDEX "expenses_status_slug_idx" ON "expenses" USING btree ("status_slug");

