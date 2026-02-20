import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, isAuthenticated } from "./replit_integrations/auth";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);

  // Seed initial data
  await storage.seedActions();

  // === CONTEXT ENGINE ===
  app.post(api.context.ingest.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.context.ingest.input.parse(req.body);
      const log = await storage.ingestContext({ ...input, userId: req.user!.id });
      
      // Trigger Prediction Engine async
      predictIntent(req.user!.id, log).catch(console.error);
      
      res.status(201).json(log);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.get(api.context.list.path, isAuthenticated, async (req, res) => {
    // Simulate context if needed
    await simulateContext(req.user!.id);
    const logs = await storage.getContextLogs(5);
    res.json(logs);
  });

  // === PREDICTIONS ===
  app.get(api.predictions.list.path, isAuthenticated, async (req, res) => {
    const preds = await storage.getPredictions(req.user!.id);
    res.json(preds);
  });

  app.post(api.predictions.act.path, isAuthenticated, async (req, res) => {
    const { action } = req.body;
    const id = parseInt(req.params.id);
    
    // Simulate execution
    const status = action === 'approve' ? 'approved' : 'rejected';
    const updated = await storage.updatePredictionStatus(id, status);
    
    if (status === 'approved') {
      // Log execution (mock)
      console.log(`Executing action for prediction ${id}`);
    }
    
    res.json(updated);
  });

  // === ACTIONS ===
  app.get(api.actions.list.path, isAuthenticated, async (req, res) => {
    const actions = await storage.getActions();
    res.json(actions);
  });

  // === PREFERENCES ===
  app.get(api.preferences.get.path, isAuthenticated, async (req, res) => {
    let prefs = await storage.getPreferences(req.user!.id);
    if (!prefs) {
      prefs = await storage.createPreferences(req.user!.id);
    }
    res.json(prefs);
  });

  app.put(api.preferences.update.path, isAuthenticated, async (req, res) => {
    const input = api.preferences.update.input.parse(req.body);
    const updated = await storage.updatePreferences(req.user!.id, input);
    res.json(updated);
  });

  return httpServer;
}

// === HELPER FUNCTIONS ===

async function simulateContext(userId: string) {
  const recent = await storage.getContextLogs(1);
  const now = new Date();
  
  // If no logs or last log > 1 min ago, generate new state
  if (recent.length === 0 || (now.getTime() - new Date(recent[0].timestamp).getTime() > 60000)) {
    const apps = ["VS Code", "Slack", "Chrome", "Zoom", "Notion"];
    const randomApp = apps[Math.floor(Math.random() * apps.length)];
    
    const log = await storage.ingestContext({
      userId,
      type: "app_usage",
      data: { appName: randomApp, windowTitle: "Project Alpha - Design Doc", duration: 60 },
    });
    
    // Trigger prediction for this simulated context
    await predictIntent(userId, log);
  }
}

async function predictIntent(userId: string, context: any) {
  // Get available actions to suggest from
  const actionsList = await storage.getActions();
  const actionsPrompt = actionsList.map(a => `${a.id}: ${a.name} (${a.description})`).join("\n");

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        {
          role: "system",
          content: `You are the "Behavioral Intelligence Engine" (BIE) for a user. 
          Analyze the context and predict the user's intent. 
          Select the most likely action from the list below.
          Return a JSON object: { "actionId": number, "predictedIntent": string, "confidenceScore": number (0-100) }.
          
          Available Actions:
          ${actionsPrompt}`
        },
        {
          role: "user",
          content: `Context: ${JSON.stringify(context.data)}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    if (result.actionId && result.confidenceScore > 50) {
      await storage.createPrediction({
        userId,
        actionId: result.actionId,
        contextSnapshot: context.data,
        predictedIntent: result.predictedIntent,
        confidenceScore: result.confidenceScore,
        status: "pending"
      });
    }
  } catch (err) {
    console.error("AI Prediction failed:", err);
  }
}
