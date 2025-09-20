import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { contentLibrary } from "./contentTables";

// Funnel and Conversion Tables
export const funnelSteps = pgTable("funnel_steps", {
  id: serial("id").primaryKey(),
  funnelId: varchar("funnel_id", { length: 255 }).notNull(),
  stepOrder: integer("step_order").notNull(),
  stepName: varchar("step_name", { length: 255 }).notNull(),
  stepType: varchar("step_type", { length: 100 }).notNull(),
  conversionRate: real("conversion_rate").default(0),
  contentId: integer("content_id").references(() => contentLibrary.id),
  configuration: jsonb("configuration").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Schema exports
export const insertFunnelStepSchema = createInsertSchema(funnelSteps);
export type FunnelStep = typeof funnelSteps.$inferSelect;