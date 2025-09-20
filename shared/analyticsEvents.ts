import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Analytics Events Core Tables
export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  userId: varchar("user_id", { length: 255 }),
  sessionId: varchar("session_id", { length: 255 }),
  eventData: jsonb("event_data").default({}),
  properties: jsonb("properties").default({}),
  timestamp: timestamp("timestamp").defaultNow(),
  source: varchar("source", { length: 100 }),
  category: varchar("category", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow()
});

export const conversionEvents = pgTable("conversion_events", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 255 }),
  userId: varchar("user_id", { length: 255 }),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  funnelStep: varchar("funnel_step", { length: 100 }),
  conversionValue: real("conversion_value").default(0),
  currency: varchar("currency", { length: 10 }).default("USD"),
  productId: varchar("product_id", { length: 255 }),
  campaignId: varchar("campaign_id", { length: 255 }),
  metadata: jsonb("metadata").default({}),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

// Schema exports
export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents);
export const insertConversionEventSchema = createInsertSchema(conversionEvents);

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type ConversionEvent = typeof conversionEvents.$inferSelect;
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type InsertConversionEvent = z.infer<typeof insertConversionEventSchema>;