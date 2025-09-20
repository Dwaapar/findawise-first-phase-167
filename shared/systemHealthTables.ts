import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// System Health and Monitoring Tables
export const systemHealth = pgTable("system_health", {
  id: serial("id").primaryKey(),
  component: varchar("component", { length: 100 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  responseTimeMs: integer("response_time_ms"),
  errorRate: real("error_rate").default(0),
  throughput: integer("throughput").default(0),
  resourceUsage: jsonb("resource_usage").default({}),
  alerts: jsonb("alerts").default([]),
  lastCheck: timestamp("last_check").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

export const performanceMetrics = pgTable("performance_metrics", {
  id: serial("id").primaryKey(),
  metricName: varchar("metric_name", { length: 255 }).notNull(),
  metricValue: real("metric_value").notNull(),
  metricUnit: varchar("metric_unit", { length: 50 }),
  component: varchar("component", { length: 100 }),
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow()
});

// Schema exports
export const insertSystemHealthSchema = createInsertSchema(systemHealth);
export const insertPerformanceMetricSchema = createInsertSchema(performanceMetrics);

export type SystemHealth = typeof systemHealth.$inferSelect;
export type PerformanceMetric = typeof performanceMetrics.$inferSelect;