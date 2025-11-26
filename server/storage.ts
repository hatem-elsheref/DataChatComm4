import { randomUUID } from "crypto";
import type {
  Dataset,
  InsertDataset,
  Project,
  InsertProject,
  Report,
  InsertReport,
  ChatMessage,
  InsertChatMessage,
  Comment,
  InsertComment,
  Activity,
} from "@shared/schema";

export interface IStorage {
  // Datasets
  getDatasets(): Promise<Dataset[]>;
  getDataset(id: string): Promise<Dataset | undefined>;
  createDataset(dataset: InsertDataset): Promise<Dataset>;
  updateDataset(id: string, updates: Partial<Dataset>): Promise<Dataset | undefined>;
  deleteDataset(id: string): Promise<boolean>;

  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  // Reports
  getReports(): Promise<Report[]>;
  getReport(id: string): Promise<Report | undefined>;
  createReport(report: InsertReport): Promise<Report>;
  updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined>;
  deleteReport(id: string): Promise<boolean>;

  // Chat Messages
  getChatMessages(datasetId?: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  clearChatMessages(datasetId?: string): Promise<void>;

  // Comments
  getComments(resourceType?: string, resourceId?: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;

  // Activities
  getActivities(limit?: number): Promise<Activity[]>;
  createActivity(activity: Omit<Activity, "id" | "timestamp">): Promise<Activity>;
}

export class MemStorage implements IStorage {
  private datasets: Map<string, Dataset> = new Map();
  private projects: Map<string, Project> = new Map();
  private reports: Map<string, Report> = new Map();
  private chatMessages: Map<string, ChatMessage> = new Map();
  private comments: Map<string, Comment> = new Map();
  private activities: Activity[] = [];

  // Datasets
  async getDatasets(): Promise<Dataset[]> {
    return Array.from(this.datasets.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getDataset(id: string): Promise<Dataset | undefined> {
    return this.datasets.get(id);
  }

  async createDataset(dataset: InsertDataset): Promise<Dataset> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const newDataset: Dataset = {
      ...dataset,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.datasets.set(id, newDataset);
    return newDataset;
  }

  async updateDataset(id: string, updates: Partial<Dataset>): Promise<Dataset | undefined> {
    const dataset = this.datasets.get(id);
    if (!dataset) return undefined;
    const updated: Dataset = {
      ...dataset,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.datasets.set(id, updated);
    return updated;
  }

  async deleteDataset(id: string): Promise<boolean> {
    return this.datasets.delete(id);
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(project: InsertProject): Promise<Project> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const newProject: Project = {
      ...project,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(id, newProject);
    return newProject;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    const updated: Project = {
      ...project,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.projects.set(id, updated);
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  // Reports
  async getReports(): Promise<Report[]> {
    return Array.from(this.reports.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getReport(id: string): Promise<Report | undefined> {
    return this.reports.get(id);
  }

  async createReport(report: InsertReport): Promise<Report> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const newReport: Report = {
      ...report,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.reports.set(id, newReport);
    return newReport;
  }

  async updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined> {
    const report = this.reports.get(id);
    if (!report) return undefined;
    const updated: Report = {
      ...report,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.reports.set(id, updated);
    return updated;
  }

  async deleteReport(id: string): Promise<boolean> {
    return this.reports.delete(id);
  }

  // Chat Messages
  async getChatMessages(datasetId?: string): Promise<ChatMessage[]> {
    const messages = Array.from(this.chatMessages.values());
    if (datasetId) {
      return messages.filter((m) => m.datasetId === datasetId).sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
    }
    return messages.sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const newMessage: ChatMessage = {
      ...message,
      id,
      timestamp: new Date().toISOString(),
    };
    this.chatMessages.set(id, newMessage);
    return newMessage;
  }

  async clearChatMessages(datasetId?: string): Promise<void> {
    if (datasetId) {
      for (const [id, msg] of this.chatMessages) {
        if (msg.datasetId === datasetId) {
          this.chatMessages.delete(id);
        }
      }
    } else {
      this.chatMessages.clear();
    }
  }

  // Comments
  async getComments(resourceType?: string, resourceId?: string): Promise<Comment[]> {
    let comments = Array.from(this.comments.values());
    if (resourceType && resourceId) {
      comments = comments.filter((c) => {
        if (resourceType === "dataset") return c.datasetId === resourceId;
        if (resourceType === "project") return c.projectId === resourceId;
        if (resourceType === "report") return c.reportId === resourceId;
        return true;
      });
    }
    return comments.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const newComment: Comment = {
      ...comment,
      id,
      createdAt: new Date().toISOString(),
    };
    this.comments.set(id, newComment);
    return newComment;
  }

  async deleteComment(id: string): Promise<boolean> {
    return this.comments.delete(id);
  }

  // Activities
  async getActivities(limit?: number): Promise<Activity[]> {
    const sorted = this.activities.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return limit ? sorted.slice(0, limit) : sorted;
  }

  async createActivity(activity: Omit<Activity, "id" | "timestamp">): Promise<Activity> {
    const newActivity: Activity = {
      ...activity,
      id: randomUUID(),
      timestamp: new Date().toISOString(),
    };
    this.activities.unshift(newActivity);
    return newActivity;
  }
}

export const storage = new MemStorage();
