CREATE TABLE "sources" (
	"slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"color" text NOT NULL,
	"icon" text,
	"created_at" timestamp DEFAULT now() NOT NULL
	"updated_at" timestamp,
	"deleted_at" timestamp,
);
--> statement-breakpoint
CREATE INDEX "sources_deleted_at_idx" ON "sources" USING btree ("deleted_at");

