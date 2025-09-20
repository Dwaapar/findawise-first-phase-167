import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Critical Missing Tables for Empire Grade System

// Neuron Registration System
export const neuronRegistrations = pgTable("neuron_registrations", {
  id: serial("id").primaryKey(),
  neuronId: varchar("neuron_id", { length: 255 }).notNull().unique(),
  name: text("name").notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  status: varchar("status", { length: 50 }).default("active"),
  version: varchar("version", { length: 50 }).default("1.0.0"),
  description: text("description"),
  capabilities: jsonb("capabilities").$type<string[]>().default([]),
  config: jsonb("config").$type<Record<string, any>>().default({}),
  metadata: jsonb("metadata").$type<Record<string, any>>().default({}),
  heartbeatUrl: text("heartbeat_url"),
  lastHeartbeat: timestamp("last_heartbeat"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Empire Configuration System
export const empireConfig = pgTable("empire_config", {
  id: serial("id").primaryKey(),
  configKey: varchar("config_key", { length: 255 }).notNull().unique(),
  configValue: jsonb("config_value").$type<any>().notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }).notNull(),
  version: varchar("version", { length: 50 }).default("1.0"),
  isActive: boolean("is_active").default(true),
  environment: varchar("environment", { length: 50 }).default("production"),
  updatedBy: varchar("updated_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Traffic Sources Tracking
export const trafficSources = pgTable("traffic_sources", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 255 }),
  userId: varchar("user_id", { length: 255 }),
  source: varchar("source", { length: 100 }).notNull(),
  medium: varchar("medium", { length: 100 }),
  campaign: varchar("campaign", { length: 255 }),
  content: varchar("content", { length: 255 }),
  term: varchar("term", { length: 255 }),
  referrer: text("referrer"),
  landingPage: text("landing_page"),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address", { length: 45 }),
  country: varchar("country", { length: 100 }),
  region: varchar("region", { length: 100 }),
  city: varchar("city", { length: 100 }),
  device: varchar("device", { length: 100 }),
  browser: varchar("browser", { length: 100 }),
  os: varchar("os", { length: 100 }),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

// Growth Metrics System
export const growthMetrics = pgTable("growth_metrics", {
  id: serial("id").primaryKey(),
  metricType: varchar("metric_type", { length: 100 }).notNull(),
  metricName: varchar("metric_name", { length: 255 }).notNull(),
  value: real("value").notNull(),
  previousValue: real("previous_value"),
  changePercent: real("change_percent"),
  dimension: varchar("dimension", { length: 100 }),
  dimensionValue: varchar("dimension_value", { length: 255 }),
  period: varchar("period", { length: 50 }).notNull(), // daily, weekly, monthly
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  metadata: jsonb("metadata").$type<Record<string, any>>().default({}),
  tags: jsonb("tags").$type<string[]>().default([]),
  source: varchar("source", { length: 100 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Central Intent Graph
export const intentGraph = pgTable("intent_graph", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  sessionId: varchar("session_id", { length: 255 }),
  intent: varchar("intent", { length: 255 }).notNull(),
  confidence: real("confidence").default(0),
  context: jsonb("context").$type<Record<string, any>>().default({}),
  actions: jsonb("actions").$type<string[]>().default([]),
  outcomes: jsonb("outcomes").$type<Record<string, any>>().default({}),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

// Analytics Registry
export const analyticsRegistry = pgTable("analytics_registry", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type", { length: 100 }).notNull().unique(),
  description: text("description"),
  schema: jsonb("schema").$type<Record<string, any>>().notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  priority: integer("priority").default(1),
  retentionDays: integer("retention_days").default(90),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Schemas
export const insertNeuronRegistrationSchema = createInsertSchema(neuronRegistrations);
export const insertEmpireConfigSchema = createInsertSchema(empireConfig);
export const insertTrafficSourceSchema = createInsertSchema(trafficSources);
export const insertGrowthMetricSchema = createInsertSchema(growthMetrics);
export const insertIntentGraphSchema = createInsertSchema(intentGraph);
export const insertAnalyticsRegistrySchema = createInsertSchema(analyticsRegistry);

// Types
export type NeuronRegistration = typeof neuronRegistrations.$inferSelect;
export type EmpireConfig = typeof empireConfig.$inferSelect;
export type TrafficSource = typeof trafficSources.$inferSelect;
export type GrowthMetric = typeof growthMetrics.$inferSelect;
export type IntentGraph = typeof intentGraph.$inferSelect;
export type AnalyticsRegistry = typeof analyticsRegistry.$inferSelect;