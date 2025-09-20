import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Content Management Tables
export const contentLibrary = pgTable("content_library", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  contentType: varchar("content_type", { length: 100 }).notNull(),
  contentBody: text("content_body"),
  tags: jsonb("tags").default([]),
  category: varchar("category", { length: 100 }),
  status: varchar("status", { length: 50 }).default("draft"),
  performanceMetrics: jsonb("performance_metrics").default({}),
  seoMetadata: jsonb("seo_metadata").default({}),
  createdBy: varchar("created_by", { length: 255 }),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const personalizationRules = pgTable("personalization_rules", {
  id: serial("id").primaryKey(),
  ruleName: varchar("rule_name", { length: 255 }).notNull(),
  conditions: jsonb("conditions").notNull(),
  actions: jsonb("actions").notNull(),
  priority: integer("priority").default(0),
  isActive: boolean("is_active").default(true),
  performanceMetrics: jsonb("performance_metrics").default({}),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Schema exports
export const insertContentLibrarySchema = createInsertSchema(contentLibrary);
export const insertPersonalizationRuleSchema = createInsertSchema(personalizationRules);

export type ContentLibrary = typeof contentLibrary.$inferSelect;
export type PersonalizationRule = typeof personalizationRules.$inferSelect;