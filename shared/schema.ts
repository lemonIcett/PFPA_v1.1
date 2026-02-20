import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models
export * from "./models/auth";
export * from "./models/chat";

// === CONTEXT ENGINE ===
export const contextLogs = pgTable("context_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Links to Replit Auth user ID
  type: text("type").notNull(), // 'app_usage', 'location', 'calendar', 'communication'
  data: jsonb("data").notNull(), // Flexible payload: { appName: "VS Code", duration: 300 }
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// === ACTION LIBRARY ===
export const actions = pgTable("actions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // "Draft Email", "Schedule Meeting"
  description: text("description").notNull(),
  category: text("category").notNull(), // "Productivity", "Communication", "System"
  riskLevel: text("risk_level").notNull(), // "green", "yellow", "red"
  parametersSchema: jsonb("parameters_schema"), // JSON schema for required params
});

// === PREDICTION ENGINE ===
export const predictions = pgTable("predictions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  actionId: integer("action_id").references(() => actions.id),
  contextSnapshot: jsonb("context_snapshot").notNull(), // The context that triggered this
  predictedIntent: text("predicted_intent").notNull(), // Human readable: "User likely wants to schedule a meeting"
  confidenceScore: integer("confidence_score").notNull(), // 0-100
  status: text("status").default("pending").notNull(), // 'pending', 'approved', 'rejected', 'auto_executed'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// === EXECUTION LOG ===
export const actionExecutions = pgTable("action_executions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  actionId: integer("action_id").references(() => actions.id),
  predictionId: integer("prediction_id").references(() => predictions.id),
  status: text("status").notNull(), // 'success', 'failed'
  result: jsonb("result"), // { emailDraftId: "123" }
  executedAt: timestamp("executed_at").defaultNow().notNull(),
});

// === USER PREFERENCES ===
export const preferences = pgTable("preferences", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  autoExecuteConfidenceThreshold: integer("auto_execute_threshold").default(90).notNull(),
  notificationsEnabled: boolean("notifications_enabled").default(true).notNull(),
  theme: text("theme").default("system").notNull(),
});

// === SCHEMAS ===
export const insertContextLogSchema = createInsertSchema(contextLogs).omit({ id: true, timestamp: true });
export const insertActionSchema = createInsertSchema(actions).omit({ id: true });
export const insertPredictionSchema = createInsertSchema(predictions).omit({ id: true, createdAt: true });
export const insertExecutionSchema = createInsertSchema(actionExecutions).omit({ id: true, executedAt: true });
export const insertPreferenceSchema = createInsertSchema(preferences).omit({ id: true });

// === TYPES ===
export type ContextLog = typeof contextLogs.$inferSelect;
export type Action = typeof actions.$inferSelect;
export type Prediction = typeof predictions.$inferSelect;
export type ActionExecution = typeof actionExecutions.$inferSelect;
export type Preference = typeof preferences.$inferSelect;

export type InsertContextLog = z.infer<typeof insertContextLogSchema>;
export type InsertAction = z.infer<typeof insertActionSchema>;
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;

// Complex Types for API
export type PredictionWithAction = Prediction & { action: Action };
