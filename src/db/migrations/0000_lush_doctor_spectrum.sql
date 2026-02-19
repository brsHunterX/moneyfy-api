CREATE TABLE "categories" (
	"slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"color" text NOT NULL,
	"icon" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	"deleted_at" timestamp
);
--> statement-breakpoint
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
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "incomes" (
	"id" text PRIMARY KEY NOT NULL,
	"planning_id" text NOT NULL,
	"description" text NOT NULL,
	"amount" bigint NOT NULL,
	"source_slug" text NOT NULL,
	"month" integer NOT NULL,
	"year" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "plannings" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"owner_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"color" text NOT NULL,
	"icon" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "status" (
	"slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"color" text NOT NULL,
	"icon" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_planning_id_plannings_id_fk" FOREIGN KEY ("planning_id") REFERENCES "public"."plannings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_category_slug_categories_slug_fk" FOREIGN KEY ("category_slug") REFERENCES "public"."categories"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_status_slug_status_slug_fk" FOREIGN KEY ("status_slug") REFERENCES "public"."status"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incomes" ADD CONSTRAINT "incomes_planning_id_plannings_id_fk" FOREIGN KEY ("planning_id") REFERENCES "public"."plannings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incomes" ADD CONSTRAINT "incomes_source_slug_sources_slug_fk" FOREIGN KEY ("source_slug") REFERENCES "public"."sources"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plannings" ADD CONSTRAINT "plannings_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "categories_deleted_at_idx" ON "categories" USING btree ("deleted_at");--> statement-breakpoint
CREATE INDEX "expenses_planning_id_idx" ON "expenses" USING btree ("planning_id");--> statement-breakpoint
CREATE INDEX "expenses_planning_id_year_month_idx" ON "expenses" USING btree ("planning_id","year","month");--> statement-breakpoint
CREATE INDEX "expenses_planning_id_status_slug_idx" ON "expenses" USING btree ("planning_id","status_slug");--> statement-breakpoint
CREATE INDEX "expenses_category_slug_idx" ON "expenses" USING btree ("category_slug");--> statement-breakpoint
CREATE INDEX "expenses_status_slug_idx" ON "expenses" USING btree ("status_slug");--> statement-breakpoint
CREATE INDEX "incomes_planning_id_idx" ON "incomes" USING btree ("planning_id");--> statement-breakpoint
CREATE INDEX "incomes_planning_id_year_month_idx" ON "incomes" USING btree ("planning_id","year","month");--> statement-breakpoint
CREATE INDEX "incomes_source_slug_idx" ON "incomes" USING btree ("source_slug");--> statement-breakpoint
CREATE INDEX "plannings_owner_id_idx" ON "plannings" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "plannings_deleted_at_idx" ON "plannings" USING btree ("deleted_at");--> statement-breakpoint
CREATE INDEX "sources_deleted_at_idx" ON "sources" USING btree ("deleted_at");--> statement-breakpoint
CREATE INDEX "status_deleted_at_idx" ON "status" USING btree ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "users" USING btree ("email");