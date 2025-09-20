import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { contentLibrary } from "./contentTables";

// Campaign and Marketing Tables
export const campaignManagement = pgTable("campaign_management", {
  id: serial("id").primaryKey(),
  campaignName: varchar("campaign_name", { length: 255 }).notNull(),
  campaignType: varchar("campaign_type", { length: 100 }).notNull(),
  status: varchar("status", { length: 50 }).default("draft"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  budget: real("budget").default(0),
  spentAmount: real("spent_amount").default(0),
  targetAudience: jsonb("target_audience").default({}),
  creativeAssets: jsonb("creative_assets").default([]),
  performanceData: jsonb("performance_data").default({}),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const abTestExperiments = pgTable("ab_test_experiments", {
  id: serial("id").primaryKey(),
  experimentName: varchar("experiment_name", { length: 255 }).notNull(),
  hypothesis: text("hypothesis"),
  variants: jsonb("variants").notNull(),
  allocationPercentage: jsonb("allocation_percentage").notNull(),
  successMetrics: jsonb("success_metrics").default([]),
  status: varchar("status", { length: 50 }).default("draft"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  results: jsonb("results").default({}),
  createdBy: varchar("created_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Schema exports
export const insertCampaignManagementSchema = createInsertSchema(campaignManagement);
export const insertAbTestExperimentSchema = createInsertSchema(abTestExperiments);

export type CampaignManagement = typeof campaignManagement.$inferSelect;
export type AbTestExperiment = typeof abTestExperiments.$inferSelect;