import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { AuditResult } from "@/lib/ai/schema";
import type { ScrapedPage } from "@/lib/scraper/types";

export const auditStatusEnum = pgEnum("audit_status", ["completed", "failed"]);

export const audits = pgTable(
  "audits",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull().unique(),
    targetUrl: text("target_url").notNull(),
    normalizedUrl: text("normalized_url").notNull(),
    urlHash: varchar("url_hash", { length: 64 }).notNull(),
    status: auditStatusEnum("status").notNull(),
    overallScore: integer("overall_score"),
    scrapedData: jsonb("scraped_data").$type<ScrapedPage>(),
    auditResult: jsonb("audit_result").$type<AuditResult>(),
    isPreset: boolean("is_preset").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("audits_url_hash_idx").on(table.urlHash),
    index("audits_normalized_url_idx").on(table.normalizedUrl),
    index("audits_preset_created_at_idx").on(table.isPreset, table.createdAt),
  ]
).enableRLS();

export type Audit = typeof audits.$inferSelect;
export type NewAudit = typeof audits.$inferInsert;
