import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Revenue and Business Intelligence Tables
export const revenueTracking = pgTable("revenue_tracking", {
  id: serial("id").primaryKey(),
  transactionId: varchar("transaction_id", { length: 255 }).unique(),
  userId: varchar("user_id", { length: 255 }),
  sessionId: varchar("session_id", { length: 255 }),
  amount: real("amount").notNull(),
  currency: varchar("currency", { length: 10 }).default("USD"),
  paymentMethod: varchar("payment_method", { length: 50 }),
  status: varchar("status", { length: 50 }).default("pending"),
  commissionAmount: real("commission_amount").default(0),
  affiliateId: varchar("affiliate_id", { length: 255 }),
  productDetails: jsonb("product_details").default({}),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Schema exports
export const insertRevenueTrackingSchema = createInsertSchema(revenueTracking);
export type RevenueTracking = typeof revenueTracking.$inferSelect;