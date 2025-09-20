import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Security and Audit Tables
export const securityEvents = pgTable("security_events", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  severity: varchar("severity", { length: 20 }).notNull(),
  userId: varchar("user_id", { length: 255 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  eventDetails: jsonb("event_details").default({}),
  riskScore: integer("risk_score").default(0),
  handled: boolean("handled").default(false),
  handler: varchar("handler", { length: 255 }),
  resolutionNotes: text("resolution_notes"),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

export const apiKeys = pgTable("api_keys", {
  id: serial("id").primaryKey(),
  keyName: varchar("key_name", { length: 255 }).notNull(),
  keyHash: varchar("key_hash", { length: 500 }).notNull().unique(),
  userId: varchar("user_id", { length: 255 }),
  permissions: jsonb("permissions").default([]),
  rateLimit: integer("rate_limit").default(1000),
  usageCount: integer("usage_count").default(0),
  lastUsed: timestamp("last_used"),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const auditTrail = pgTable("audit_trail", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  action: varchar("action", { length: 255 }).notNull(),
  resourceType: varchar("resource_type", { length: 100 }),
  resourceId: varchar("resource_id", { length: 255 }),
  oldValues: jsonb("old_values").default({}),
  newValues: jsonb("new_values").default({}),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow()
});

// Schema exports
export const insertSecurityEventSchema = createInsertSchema(securityEvents);
export const insertApiKeySchema = createInsertSchema(apiKeys);
export const insertAuditTrailSchema = createInsertSchema(auditTrail);

export type SecurityEvent = typeof securityEvents.$inferSelect;
export type ApiKey = typeof apiKeys.$inferSelect;
export type AuditTrail = typeof auditTrail.$inferSelect;