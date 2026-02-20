import { db } from "./db";
import { 
  contextLogs, actions, predictions, actionExecutions, preferences,
  type ContextLog, type Action, type Prediction, type ActionExecution, type Preference,
  type InsertContextLog, type InsertAction, type InsertPrediction, type InsertContextLog as InsertContext,
  type PredictionWithAction
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Context
  ingestContext(log: InsertContextLog): Promise<ContextLog>;
  getContextLogs(limit?: number): Promise<ContextLog[]>;
  
  // Actions
  getActions(): Promise<Action[]>;
  createAction(action: InsertAction): Promise<Action>;
  
  // Predictions
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  getPredictions(userId: string): Promise<PredictionWithAction[]>;
  updatePredictionStatus(id: number, status: string): Promise<Prediction>;
  
  // Preferences
  getPreferences(userId: string): Promise<Preference | undefined>;
  updatePreferences(userId: string, prefs: Partial<Preference>): Promise<Preference>;
  createPreferences(userId: string): Promise<Preference>;

  // Seed
  seedActions(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async ingestContext(log: InsertContextLog): Promise<ContextLog> {
    const [entry] = await db.insert(contextLogs).values(log).returning();
    return entry;
  }

  async getContextLogs(limit: number = 50): Promise<ContextLog[]> {
    return await db.select().from(contextLogs).orderBy(desc(contextLogs.timestamp)).limit(limit);
  }

  async getActions(): Promise<Action[]> {
    return await db.select().from(actions);
  }

  async createAction(action: InsertAction): Promise<Action> {
    const [entry] = await db.insert(actions).values(action).returning();
    return entry;
  }

  async createPrediction(prediction: InsertPrediction): Promise<Prediction> {
    const [entry] = await db.insert(predictions).values(prediction).returning();
    return entry;
  }

  async getPredictions(userId: string): Promise<PredictionWithAction[]> {
    const rows = await db
      .select({
        prediction: predictions,
        action: actions,
      })
      .from(predictions)
      .leftJoin(actions, eq(predictions.actionId, actions.id))
      .where(eq(predictions.userId, userId))
      .orderBy(desc(predictions.createdAt));
      
    return rows.map(r => ({ ...r.prediction, action: r.action! }));
  }

  async updatePredictionStatus(id: number, status: string): Promise<Prediction> {
    const [entry] = await db
      .update(predictions)
      .set({ status })
      .where(eq(predictions.id, id))
      .returning();
    return entry;
  }

  async getPreferences(userId: string): Promise<Preference | undefined> {
    const [pref] = await db.select().from(preferences).where(eq(preferences.userId, userId));
    return pref;
  }

  async createPreferences(userId: string): Promise<Preference> {
    const [pref] = await db.insert(preferences).values({ userId }).returning();
    return pref;
  }

  async updatePreferences(userId: string, prefs: Partial<Preference>): Promise<Preference> {
    const [updated] = await db
      .update(preferences)
      .set(prefs)
      .where(eq(preferences.userId, userId))
      .returning();
    return updated;
  }

  async seedActions(): Promise<void> {
    const existing = await this.getActions();
    if (existing.length === 0) {
      await this.createAction({
        name: "Draft 'Running Late' Email",
        description: "Drafts an email to meeting participants.",
        category: "Communication",
        riskLevel: "green",
        parametersSchema: { recipient: "string" }
      });
      await this.createAction({
        name: "Schedule Focus Time",
        description: "Blocks 2 hours on calendar.",
        category: "Productivity",
        riskLevel: "green",
        parametersSchema: { duration: "number" }
      });
      await this.createAction({
        name: "Summarize Slack Thread",
        description: "Generates a summary of the active thread.",
        category: "Productivity",
        riskLevel: "yellow",
        parametersSchema: { channelId: "string" }
      });
    }
  }
}

export const storage = new DatabaseStorage();
