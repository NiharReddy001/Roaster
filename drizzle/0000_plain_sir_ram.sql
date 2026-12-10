CREATE TYPE "public"."audit_status" AS ENUM('completed', 'failed');--> statement-breakpoint
CREATE TABLE "audits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(64) NOT NULL,
	"target_url" text NOT NULL,
	"normalized_url" text NOT NULL,
	"url_hash" varchar(64) NOT NULL,
	"status" "audit_status" NOT NULL,
	"overall_score" integer,
	"scraped_data" jsonb,
	"audit_result" jsonb,
	"is_preset" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "audits_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "audits" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "audits_url_hash_idx" ON "audits" USING btree ("url_hash");--> statement-breakpoint
CREATE INDEX "audits_normalized_url_idx" ON "audits" USING btree ("normalized_url");--> statement-breakpoint
CREATE INDEX "audits_preset_created_at_idx" ON "audits" USING btree ("is_preset","created_at");