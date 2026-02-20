import { z } from 'zod';
import { 
  insertContextLogSchema, 
  insertPredictionSchema, 
  contextLogs, 
  predictions, 
  actions, 
  actionExecutions,
  preferences,
  insertPreferenceSchema
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  context: {
    ingest: {
      method: 'POST' as const,
      path: '/api/context/ingest' as const,
      input: insertContextLogSchema,
      responses: {
        201: z.custom<typeof contextLogs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/context' as const,
      input: z.object({ limit: z.string().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof contextLogs.$inferSelect>()),
      },
    },
  },
  predictions: {
    list: {
      method: 'GET' as const,
      path: '/api/predictions' as const,
      responses: {
        200: z.array(z.custom<typeof predictions.$inferSelect & { action: typeof actions.$inferSelect }>()),
      },
    },
    act: {
      method: 'POST' as const,
      path: '/api/predictions/:id/act' as const,
      input: z.object({ action: z.enum(['approve', 'reject']) }),
      responses: {
        200: z.custom<typeof predictions.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  actions: {
    list: {
      method: 'GET' as const,
      path: '/api/actions' as const,
      responses: {
        200: z.array(z.custom<typeof actions.$inferSelect>()),
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/actions/history' as const,
      responses: {
        200: z.array(z.custom<typeof actionExecutions.$inferSelect & { action: typeof actions.$inferSelect }>()),
      },
    },
  },
  preferences: {
    get: {
      method: 'GET' as const,
      path: '/api/preferences' as const,
      responses: {
        200: z.custom<typeof preferences.$inferSelect>(),
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/preferences' as const,
      input: insertPreferenceSchema.partial(),
      responses: {
        200: z.custom<typeof preferences.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
