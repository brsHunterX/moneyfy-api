CREATE TABLE "plannings" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"owner_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
	"updated_at" timestamp,
	"deleted_at" timestamp,
);
--> statement-breakpoint
ALTER TABLE "plannings" ADD CONSTRAINT "plannings_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "plannings_owner_id_idx" ON "plannings" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "plannings_deleted_at_idx" ON "plannings" USING btree ("deleted_at");