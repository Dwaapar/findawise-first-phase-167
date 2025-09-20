import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Compliance and Data Protection Tables
export const complianceAudit = pgTable("compliance_audit", {
  id: serial("id").primaryKey(),
  auditType: varchar("audit_type", { length: 100 }).notNull(),
  entityType: varchar("entity_type", { length: 100 }).notNull(),
  entityId: varchar("entity_id", { length: 255 }).notNull(),
  complianceRule: varchar("compliance_rule", { length: 255 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  details: jsonb("details").default({}),
  remediationActions: jsonb("remediation_actions").default([]),
  auditor: varchar("auditor", { length: 255 }),
  auditDate: timestamp("audit_date").defaultNow(),
  nextAuditDate: timestamp("next_audit_date"),
  isCompliant: boolean("is_compliant").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const dataProcessingLogs = pgTable("data_processing_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  dataType: varchar("data_type", { length: 100 }).notNull(),
  processingPurpose: varchar("processing_purpose", { length: 255 }).notNull(),
  legalBasis: varchar("legal_basis", { length: 100 }).notNull(),
  consentGiven: boolean("consent_given").default(false),
  consentTimestamp: timestamp("consent_timestamp"),
  dataRetentionPeriod: integer("data_retention_period"),
  processingDetails: jsonb("processing_details").default({}),
  createdAt: timestamp("created_at").defaultNow()
});

// Schema exports
export const insertComplianceAuditSchema = createInsertSchema(complianceAudit);
export const insertDataProcessingLogSchema = createInsertSchema(dataProcessingLogs);

export type ComplianceAudit = typeof complianceAudit.$inferSelect;
export type DataProcessingLog = typeof dataProcessingLogs.$inferSelect;