import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJobSchema, insertApplicationSchema, insertCompanySchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import { uploadFile, STORAGE_BUCKETS, extractTextFromPDF } from "./lib/supabase";
import { analyzeResume } from "./lib/openai";
import { requireAuth } from "./lib/clerk-middleware";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // User role management
  app.post("/api/users/set-role", requireAuth, async (req, res) => {
    try {
      const { role } = req.body;
      const userId = (req as any).userId;

      if (role !== "student" && role !== "recruiter") {
        return res.status(400).json({ error: "Invalid role" });
      }

      // If recruiter, create company profile
      if (role === "recruiter") {
        const existingCompany = await storage.getCompanyByClerkUserId(userId);
        if (!existingCompany) {
          const company = await storage.createCompany({
            name: `${userId}'s Company`,
            description: null,
            logoUrl: null,
            website: null,
            clerkUserId: userId,
          });
          return res.json({ role, company });
        }
      }

      res.json({ role });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Company endpoints
  app.get("/api/company/me", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const company = await storage.getCompanyByClerkUserId(userId);
      
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      res.json(company);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/company/me", requireAuth, upload.single('logo'), async (req, res) => {
    try {
      const userId = (req as any).userId;
      const company = await storage.getCompanyByClerkUserId(userId);
      
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      let logoUrl = company.logoUrl;

      // Handle logo upload
      if (req.file) {
        const fileName = `${company.id}-${Date.now()}.${req.file.mimetype.split('/')[1]}`;
        const { publicUrl } = await uploadFile(
          STORAGE_BUCKETS.COMPANY_LOGOS,
          fileName,
          req.file.buffer,
          req.file.mimetype
        );
        logoUrl = publicUrl;
      }

      const updated = await storage.updateCompany(company.id, {
        name: req.body.name || company.name,
        description: req.body.description || company.description,
        website: req.body.website || company.website,
        logoUrl,
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Job endpoints
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      res.json(jobs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/jobs/my-jobs", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const company = await storage.getCompanyByClerkUserId(userId);
      
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      const jobs = await storage.getJobsByCompanyId(company.id);
      res.json(jobs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      res.json(job);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/jobs", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const company = await storage.getCompanyByClerkUserId(userId);
      
      if (!company) {
        return res.status(404).json({ error: "Company not found. Please set up your company profile first." });
      }

      const validatedData = insertJobSchema.parse(req.body);
      
      // Ensure the job is being created for the authenticated user's company
      if (validatedData.companyId !== company.id) {
        return res.status(403).json({ error: "Unauthorized to create job for this company" });
      }

      const job = await storage.createJob(validatedData);
      res.status(201).json(job);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation error", details: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // Application endpoints
  app.get("/api/applications/user", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const applications = await storage.getApplicationsByClerkUserId(userId);
      res.json(applications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/applications/company", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const company = await storage.getCompanyByClerkUserId(userId);
      
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      const applications = await storage.getApplicationsByCompanyId(company.id);
      
      // Enrich with job details
      const enriched = await Promise.all(
        applications.map(async (app) => {
          const job = await storage.getJob(app.jobId);
          return {
            ...app,
            job,
          };
        })
      );

      res.json(enriched);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/applications", requireAuth, upload.single('resume'), async (req, res) => {
    try {
      const userId = (req as any).userId;

      if (!req.file) {
        return res.status(400).json({ error: "Resume file is required" });
      }

      const { jobId, studentName, studentEmail, clerkUserId } = req.body;

      // Verify the user is applying for themselves
      if (clerkUserId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Check if already applied
      const existingApplications = await storage.getApplicationsByClerkUserId(userId);
      const alreadyApplied = existingApplications.some(app => app.jobId === jobId);
      
      if (alreadyApplied) {
        return res.status(400).json({ error: "You have already applied to this job" });
      }

      // Upload resume to Supabase Storage
      const fileName = `${userId}-${jobId}-${Date.now()}.pdf`;
      const { publicUrl } = await uploadFile(
        STORAGE_BUCKETS.RESUMES,
        fileName,
        req.file.buffer,
        req.file.mimetype
      );

      // Create application
      const application = await storage.createApplication({
        jobId,
        clerkUserId,
        studentName,
        studentEmail,
        resumeUrl: publicUrl,
        resumeFileName: req.file.originalname,
        aiAnalysis: null,
      });

      // Get job details for AI analysis
      const job = await storage.getJob(jobId);
      
      if (job) {
        // Run AI analysis in background (don't wait for it)
        (async () => {
          try {
            const resumeText = await extractTextFromPDF(req.file!.buffer);
            const analysis = await analyzeResume(resumeText, job.description);
            await storage.updateApplicationAiAnalysis(application.id, analysis);
          } catch (error) {
            console.error("AI analysis failed:", error);
          }
        })();
      }

      res.status(201).json(application);
    } catch (error: any) {
      console.error("Application error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/applications/:id/status", requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      const userId = (req as any).userId;

      // Verify the user owns the company that posted the job
      const application = await storage.getApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }

      const job = await storage.getJob(application.jobId);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const company = await storage.getCompany(job.companyId);
      if (!company || company.clerkUserId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      const updated = await storage.updateApplicationStatus(req.params.id, status);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
