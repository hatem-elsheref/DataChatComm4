import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import OpenAI from "openai";
import { storage } from "./storage";
import {
  insertDatasetSchema,
  insertProjectSchema,
  insertReportSchema,
  insertCommentSchema,
} from "@shared/schema";

const upload = multer({ storage: multer.memoryStorage() });

// the newest OpenAI model is "gpt-4o" - use this as default, or allow override via env
// Initialize OpenAI client lazily to avoid errors when API key is not set
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o";
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI | null {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
}

function detectColumnType(values: unknown[]): "string" | "number" | "date" | "boolean" {
  const nonNull = values.filter((v) => v !== null && v !== undefined && v !== "");
  if (nonNull.length === 0) return "string";

  const sample = nonNull.slice(0, 100);
  
  // Check if all are booleans
  const boolCount = sample.filter((v) => 
    typeof v === "boolean" || v === "true" || v === "false"
  ).length;
  if (boolCount === sample.length) return "boolean";

  // Check if all are numbers
  const numCount = sample.filter((v) => !isNaN(Number(v))).length;
  if (numCount === sample.length) return "number";

  // Check if all are dates
  const dateCount = sample.filter((v) => {
    const d = new Date(v as string);
    return !isNaN(d.getTime()) && String(v).match(/\d{4}|\d{1,2}[\/\-]\d{1,2}/);
  }).length;
  if (dateCount === sample.length) return "date";

  return "string";
}

function parseCSV(buffer: Buffer): { data: Record<string, unknown>[]; columns: { name: string; type: "string" | "number" | "date" | "boolean" }[] } {
  const content = buffer.toString("utf-8");
  const result = Papa.parse(content, { header: true, skipEmptyLines: true });
  const data = result.data as Record<string, unknown>[];
  
  const columns = (result.meta.fields || []).map((name) => {
    const values = data.map((row) => row[name]);
    return { name, type: detectColumnType(values) };
  });

  return { data, columns };
}

function parseExcel(buffer: Buffer): { data: Record<string, unknown>[]; columns: { name: string; type: "string" | "number" | "date" | "boolean" }[] } {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
  
  if (data.length === 0) return { data: [], columns: [] };
  
  const columns = Object.keys(data[0]).map((name) => {
    const values = data.map((row) => row[name]);
    return { name, type: detectColumnType(values) };
  });

  return { data, columns };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Dataset routes
  app.get("/api/datasets", async (req, res) => {
    try {
      const datasets = await storage.getDatasets();
      res.json(datasets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch datasets" });
    }
  });

  app.get("/api/datasets/:id", async (req, res) => {
    try {
      const dataset = await storage.getDataset(req.params.id);
      if (!dataset) {
        return res.status(404).json({ error: "Dataset not found" });
      }
      res.json(dataset);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dataset" });
    }
  });

  app.post("/api/datasets/upload", upload.array("files"), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const datasets = [];
      for (const file of files) {
        let parsed: { data: Record<string, unknown>[]; columns: { name: string; type: "string" | "number" | "date" | "boolean" }[] };
        
        if (file.originalname.endsWith(".csv")) {
          parsed = parseCSV(file.buffer);
        } else if (file.originalname.endsWith(".xlsx") || file.originalname.endsWith(".xls")) {
          parsed = parseExcel(file.buffer);
        } else {
          continue;
        }

        const dataset = await storage.createDataset({
          name: file.originalname.replace(/\.[^/.]+$/, ""),
          fileName: file.originalname,
          fileSize: file.size,
          rowCount: parsed.data.length,
          columnCount: parsed.columns.length,
          columns: parsed.columns,
          data: parsed.data,
        });

        await storage.createActivity({
          type: "upload",
          description: `Uploaded ${file.originalname}`,
          userId: "user-1",
          userName: "Alex Johnson",
          resourceId: dataset.id,
          resourceType: "dataset",
        });

        datasets.push(dataset);
      }

      res.json({ datasets });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload files" });
    }
  });

  app.delete("/api/datasets/:id", async (req, res) => {
    try {
      const success = await storage.deleteDataset(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Dataset not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete dataset" });
    }
  });

  // Project routes
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const result = insertProjectSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.message });
      }
      const project = await storage.createProject(result.data);
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const success = await storage.deleteProject(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  // Report routes
  app.get("/api/reports", async (req, res) => {
    try {
      const reports = await storage.getReports();
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.post("/api/reports", async (req, res) => {
    try {
      const result = insertReportSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.message });
      }
      const report = await storage.createReport(result.data);
      
      await storage.createActivity({
        type: "report",
        description: `Created report: ${result.data.name}`,
        userId: "user-1",
        userName: "Alex Johnson",
        resourceId: report.id,
        resourceType: "report",
      });

      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Failed to create report" });
    }
  });

  app.delete("/api/reports/:id", async (req, res) => {
    try {
      const success = await storage.deleteReport(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete report" });
    }
  });

  app.get("/api/reports/:id/export/pdf", async (req, res) => {
    try {
      const report = await storage.getReport(req.params.id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      // For now, return a simple text file since we can't generate PDF on backend easily
      // In production, you'd use something like puppeteer or a PDF library
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${report.name}.pdf"`);
      res.send(`Report: ${report.name}\n\nThis is a placeholder PDF export.`);
    } catch (error) {
      res.status(500).json({ error: "Failed to export report" });
    }
  });

  // Activity routes
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const activities = await storage.getActivities(limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Comment routes
  app.get("/api/comments", async (req, res) => {
    try {
      const { resourceType, resourceId } = req.query;
      const comments = await storage.getComments(
        resourceType as string,
        resourceId as string
      );
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post("/api/comments", async (req, res) => {
    try {
      const result = insertCommentSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.message });
      }
      const comment = await storage.createComment(result.data);
      
      await storage.createActivity({
        type: "comment",
        description: "Added a comment",
        userId: result.data.authorId,
        userName: result.data.authorName,
      });

      res.json(comment);
    } catch (error) {
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // Chat route with OpenAI
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, datasetId } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      let dataContext = "";
      if (datasetId) {
        const dataset = await storage.getDataset(datasetId);
        if (dataset) {
          // Prepare a summary of the data for context
          const sampleData = dataset.data.slice(0, 10);
          const columnInfo = dataset.columns.map((c) => `${c.name} (${c.type})`).join(", ");
          dataContext = `
You have access to a dataset called "${dataset.name}" with ${dataset.rowCount} rows and ${dataset.columnCount} columns.
Columns: ${columnInfo}

Sample data (first 10 rows):
${JSON.stringify(sampleData, null, 2)}

Please analyze this data and answer the user's question. Provide insights, statistics, or explanations as needed.
`;
        }
      }

      const client = getOpenAI();
      if (!client) {
        return res.json({
          response: "I apologize, but the AI service is not configured. Please add your OpenAI API key to enable data analysis features.",
        });
      }

      const systemPrompt = `You are a helpful data analyst assistant. You help users understand and analyze their data.
${dataContext}
Be concise but thorough in your analysis. Use numbers and statistics when relevant.
If asked about trends, provide specific insights from the data.
Format your responses clearly with bullet points or sections when appropriate.`;

      let response: string;
      try {
        const completion = await client.chat.completions.create({
          model: OPENAI_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          max_tokens: 1024,
        });
        response = completion.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";
      } catch (apiError: any) {
        console.error("OpenAI API error:", apiError?.message || apiError);
        return res.json({
          response: "I encountered an error while analyzing your data. Please try again or check if your API key is valid.",
        });
      }

      // Store the chat message
      await storage.createChatMessage({
        role: "user",
        content: message,
        datasetId,
      });
      await storage.createChatMessage({
        role: "assistant",
        content: response,
        datasetId,
      });

      res.json({ response });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // Chat history
  app.get("/api/chat/history", async (req, res) => {
    try {
      const { datasetId } = req.query;
      const messages = await storage.getChatMessages(datasetId as string);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat history" });
    }
  });

  return httpServer;
}
