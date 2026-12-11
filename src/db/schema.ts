import type { AdapterAccountType } from "@auth/core/adapters";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { AuditResult } from "@/lib/ai/schema";
import type { ScrapedPage } from "@/lib/scraper/types";

export const auditStatusEnum = pgEnum("audit_status", ["completed", "failed"]);
export const verdictEnum = pgEnum("roast_verdict", [
  "BURNT",
  "RAW",
  "MEDIUM",
  "GOLDEN",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name"),
    email: text("email").notNull().unique(),
    emailVerified: timestamp("email_verified", {
      mode: "date",
      withTimezone: true,
    }),
    passwordHash: text("password_hash"),
    image: text("image"),
    auditsUsed: integer("audits_used").default(0).notNull(),
    maxAudits: integer("max_audits").default(5).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  }
).enableRLS();

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (table) => [
    primaryKey({ columns: [table.provider, table.providerAccountId] }),
    index("accounts_user_id_idx").on(table.userId),
  ]
).enableRLS();

export const audits = pgTable(
  "audits",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull().unique(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    targetUrl: text("target_url").notNull(),
    normalizedUrl: text("normalized_url").notNull(),
    urlHash: varchar("url_hash", { length: 64 }).notNull(),
    status: auditStatusEnum("status").notNull(),
    overallScore: integer("overall_score"),
    verdict: verdictEnum("verdict"),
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
    index("audits_user_id_created_at_idx").on(table.userId, table.createdAt),
  ]
).enableRLS();

export const guestUsage = pgTable("guest_usage", {
  fingerprintHash: varchar("fingerprint_hash", { length: 64 }).primaryKey(),
  auditsCount: integer("audits_count").default(0).notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
}).enableRLS();

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.identifier, table.token] })]
).enableRLS();

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Audit = typeof audits.$inferSelect;
export type NewAudit = typeof audits.$inferInsert;
export type GuestUsage = typeof guestUsage.$inferSelect;
export type VerificationToken = typeof verificationTokens.$inferSelect;
