import { z } from "zod";

// Dataset schema
export const datasetSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  fileName: z.string(),
  fileSize: z.number(),
  rowCount: z.number(),
  columnCount: z.number(),
  columns: z.array(z.object({
    name: z.string(),
    type: z.enum(["string", "number", "date", "boolean"]),
  })),
  data: z.array(z.record(z.unknown())),
  projectId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const insertDatasetSchema = datasetSchema.omit({ id: true, createdAt: true, updatedAt: true });

export type Dataset = z.infer<typeof datasetSchema>;
export type InsertDataset = z.infer<typeof insertDatasetSchema>;

// Project schema
export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  color: z.string().default("#3B82F6"),
  members: z.array(z.string()),
  ownerId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const insertProjectSchema = projectSchema.omit({ id: true, createdAt: true, updatedAt: true });

export type Project = z.infer<typeof projectSchema>;
export type InsertProject = z.infer<typeof insertProjectSchema>;

// Comment schema
export const commentSchema = z.object({
  id: z.string(),
  content: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  datasetId: z.string().optional(),
  projectId: z.string().optional(),
  reportId: z.string().optional(),
  createdAt: z.string(),
});

export const insertCommentSchema = commentSchema.omit({ id: true, createdAt: true });

export type Comment = z.infer<typeof commentSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;

// Chat message schema
export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  datasetId: z.string().optional(),
  timestamp: z.string(),
});

export const insertChatMessageSchema = chatMessageSchema.omit({ id: true, timestamp: true });

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

// Report schema
export const reportSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  datasetId: z.string(),
  charts: z.array(z.object({
    id: z.string(),
    type: z.enum(["line", "bar", "scatter", "pie", "area"]),
    title: z.string(),
    xAxis: z.string(),
    yAxis: z.string(),
    config: z.record(z.unknown()).optional(),
  })),
  insights: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const insertReportSchema = reportSchema.omit({ id: true, createdAt: true, updatedAt: true });

export type Report = z.infer<typeof reportSchema>;
export type InsertReport = z.infer<typeof insertReportSchema>;

// Activity log schema
export const activitySchema = z.object({
  id: z.string(),
  type: z.enum(["upload", "comment", "report", "share", "edit", "delete"]),
  description: z.string(),
  userId: z.string(),
  userName: z.string(),
  resourceId: z.string().optional(),
  resourceType: z.enum(["dataset", "project", "report"]).optional(),
  timestamp: z.string(),
});

export type Activity = z.infer<typeof activitySchema>;

// User preferences schema
export const userPreferencesSchema = z.object({
  id: z.string(),
  theme: z.enum(["light", "dark", "system"]).default("system"),
  language: z.enum(["en", "ar"]).default("en"),
  notifications: z.object({
    email: z.boolean().default(true),
    push: z.boolean().default(true),
    comments: z.boolean().default(true),
    reports: z.boolean().default(true),
  }),
});

export type UserPreferences = z.infer<typeof userPreferencesSchema>;

// User schema (simplified for demo - no auth yet)
export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  avatar: z.string().optional(),
  role: z.enum(["admin", "analyst", "viewer"]).default("analyst"),
});

export type User = z.infer<typeof userSchema>;

// API response types
export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

// Chart configuration types
export type ChartConfig = {
  id: string;
  type: "line" | "bar" | "scatter" | "pie" | "area";
  title: string;
  xAxis: string;
  yAxis: string;
  color?: string;
};

// KPI types
export type KPIData = {
  label: string;
  value: number | string;
  change?: number;
  changeType?: "increase" | "decrease" | "neutral";
  icon?: string;
};
