import {
  pgTable,
  text,
  serial,
  timestamp,
  boolean,
  integer,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const businessesTable = pgTable("businesses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logoUrl: text("logo_url"),
  category: text("category").notNull(),
  location: text("location"),
  googleReviewUrl: text("google_review_url"),
  type: text("type").notNull().default("demo"), // demo | paid
  planLabel: text("plan_label").notNull().default("custom"), // annual | quarterly | custom
  startDate: date("start_date").notNull(),
  expiryDate: date("expiry_date").notNull(),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  isDisabled: boolean("is_disabled").notNull().default(false),
  languageEn: boolean("language_en").notNull().default(true),
  languageHi: boolean("language_hi").notNull().default(false),
  languageGu: boolean("language_gu").notNull().default(false),
  services: text("services"), // comma-separated
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBusinessSchema = createInsertSchema(businessesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Business = typeof businessesTable.$inferSelect;
