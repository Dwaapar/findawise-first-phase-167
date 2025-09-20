import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// AI Tools tables for the empire
export const aiTools = pgTable("ai_tools", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  isActive: boolean("is_active").default(true),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const aiToolConfigs = pgTable("ai_tool_configs", {
  id: serial("id").primaryKey(),
  toolId: integer("tool_id").references(() => aiTools.id),
  configKey: varchar("config_key", { length: 255 }).notNull(),
  configValue: text("config_value"),
  isSecret: boolean("is_secret").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const aiToolUsageLogs = pgTable("ai_tool_usage_logs", {
  id: serial("id").primaryKey(),
  toolId: integer("tool_id").references(() => aiTools.id),
  userId: varchar("user_id", { length: 255 }),
  action: varchar("action", { length: 100 }),
  parameters: jsonb("parameters"),
  result: jsonb("result"),
  executionTimeMs: integer("execution_time_ms"),
  success: boolean("success").default(true),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow()
});

// Schema exports
export const insertAiToolSchema = createInsertSchema(aiTools);
export const insertAiToolConfigSchema = createInsertSchema(aiToolConfigs);
export const insertAiToolUsageLogSchema = createInsertSchema(aiToolUsageLogs);

export type InsertAiTool = z.infer<typeof insertAiToolSchema>;
export type InsertAiToolConfig = z.infer<typeof insertAiToolConfigSchema>;
export type InsertAiToolUsageLog = z.infer<typeof insertAiToolUsageLogSchema>;

export type AiTool = typeof aiTools.$inferSelect;
export type AiToolConfig = typeof aiToolConfigs.$inferSelect;
export type AiToolUsageLog = typeof aiToolUsageLogs.$inferSelect;