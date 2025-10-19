import { 
  type Company, 
  type InsertCompany,
  type Job,
  type InsertJob,
  type Application,
  type InsertApplication,
  type JobWithCompany,
  type ApplicationWithJob
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Company operations
  getCompany(id: string): Promise<Company | undefined>;
  getCompanyByClerkUserId(clerkUserId: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, updates: Partial<Company>): Promise<Company | undefined>;

  // Job operations
  getAllJobs(): Promise<JobWithCompany[]>;
  getJob(id: string): Promise<JobWithCompany | undefined>;
  getJobsByCompanyId(companyId: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;

  // Application operations
  getApplication(id: string): Promise<Application | undefined>;
  getApplicationsByJobId(jobId: string): Promise<Application[]>;
  getApplicationsByClerkUserId(clerkUserId: string): Promise<ApplicationWithJob[]>;
  getApplicationsByCompanyId(companyId: string): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplicationStatus(id: string, status: string): Promise<Application | undefined>;
  updateApplicationAiAnalysis(id: string, aiAnalysis: string): Promise<Application | undefined>;
}

export class MemStorage implements IStorage {
  private companies: Map<string, Company>;
  private jobs: Map<string, Job>;
  private applications: Map<string, Application>;

  constructor() {
    this.companies = new Map();
    this.jobs = new Map();
    this.applications = new Map();
  }

  // Company operations
  async getCompany(id: string): Promise<Company | undefined> {
    return this.companies.get(id);
  }

  async getCompanyByClerkUserId(clerkUserId: string): Promise<Company | undefined> {
    return Array.from(this.companies.values()).find(
      (company) => company.clerkUserId === clerkUserId
    );
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const id = randomUUID();
    const company: Company = {
      ...insertCompany,
      id,
      createdAt: new Date(),
    };
    this.companies.set(id, company);
    return company;
  }

  async updateCompany(id: string, updates: Partial<Company>): Promise<Company | undefined> {
    const company = this.companies.get(id);
    if (!company) return undefined;

    const updated = { ...company, ...updates };
    this.companies.set(id, updated);
    return updated;
  }

  // Job operations
  async getAllJobs(): Promise<JobWithCompany[]> {
    const jobs = Array.from(this.jobs.values());
    return jobs.map(job => {
      const company = this.companies.get(job.companyId);
      return {
        ...job,
        company: company!,
      };
    }).filter(job => job.company);
  }

  async getJob(id: string): Promise<JobWithCompany | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    const company = this.companies.get(job.companyId);
    if (!company) return undefined;

    return {
      ...job,
      company,
    };
  }

  async getJobsByCompanyId(companyId: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(
      (job) => job.companyId === companyId
    );
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job: Job = {
      ...insertJob,
      id,
      postedAt: new Date(),
    };
    this.jobs.set(id, job);
    return job;
  }

  // Application operations
  async getApplication(id: string): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async getApplicationsByJobId(jobId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(
      (app) => app.jobId === jobId
    );
  }

  async getApplicationsByClerkUserId(clerkUserId: string): Promise<ApplicationWithJob[]> {
    const applications = Array.from(this.applications.values()).filter(
      (app) => app.clerkUserId === clerkUserId
    );

    return applications.map(app => {
      const job = this.jobs.get(app.jobId);
      const company = job ? this.companies.get(job.companyId) : undefined;
      
      return {
        ...app,
        job: {
          ...job!,
          company: company!,
        },
      };
    }).filter(app => app.job && app.job.company);
  }

  async getApplicationsByCompanyId(companyId: string): Promise<Application[]> {
    const companyJobs = Array.from(this.jobs.values()).filter(
      (job) => job.companyId === companyId
    );
    const jobIds = new Set(companyJobs.map(job => job.id));

    return Array.from(this.applications.values()).filter(
      (app) => jobIds.has(app.jobId)
    );
  }

  async createApplication(insertApp: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const application: Application = {
      ...insertApp,
      id,
      status: "pending",
      appliedAt: new Date(),
      aiAnalysis: null,
    };
    this.applications.set(id, application);
    return application;
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    const application = this.applications.get(id);
    if (!application) return undefined;

    const updated = { ...application, status };
    this.applications.set(id, updated);
    return updated;
  }

  async updateApplicationAiAnalysis(id: string, aiAnalysis: string): Promise<Application | undefined> {
    const application = this.applications.get(id);
    if (!application) return undefined;

    const updated = { ...application, aiAnalysis };
    this.applications.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
