# JobConnect - Job Portal Web Application

## Overview
JobConnect is a modern job portal connecting students with top companies. Built with React, Node.js, Supabase, Clerk, and OpenAI, it provides a comprehensive platform for job posting, applications, and AI-powered resume analysis.

## Project Architecture

### Tech Stack
- **Frontend**: React.js + Tailwind CSS + Shadcn UI
- **Backend**: Node.js + Express
- **Database & Storage**: Supabase (PostgreSQL + File Storage)
- **Authentication**: Clerk (Email + Google OAuth)
- **AI**: OpenAI GPT-5 for resume analysis
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter

### Key Features
1. **Role-Based Authentication**
   - Students can browse jobs and apply with resumes
   - Recruiters can post jobs and review applications
   - Clerk handles authentication with role metadata

2. **Job Management**
   - Browse jobs with search and category filtering
   - Detailed job pages with company information
   - Post jobs with rich descriptions and categorization

3. **Application System**
   - Resume upload to Supabase Storage (PDF, max 5MB)
   - AI-powered resume analysis using OpenAI GPT-5
   - Application status tracking (pending, reviewed, shortlisted, rejected)

4. **Dashboard Features**
   - Student Dashboard: View all applications and their status
   - Recruiter Dashboard: Manage jobs, view applications, download resumes

5. **Company Profiles**
   - Company logo upload to Supabase Storage
   - Company description and website links

## Data Models

### Companies
- id, name, logoUrl, description, website, clerkUserId, createdAt

### Jobs
- id, title, description, category, location, jobType, companyId, postedAt

### Applications
- id, jobId, clerkUserId, studentName, studentEmail, resumeUrl, resumeFileName, status, aiAnalysis, appliedAt

## API Routes

### Authentication
- POST `/api/users/set-role` - Set user role (student/recruiter)

### Companies
- GET `/api/company/me` - Get current user's company
- PUT `/api/company/me` - Update company (with logo upload)

### Jobs
- GET `/api/jobs` - Get all jobs
- GET `/api/jobs/:id` - Get job by ID
- GET `/api/jobs/my-jobs` - Get recruiter's jobs
- POST `/api/jobs` - Create new job

### Applications
- GET `/api/applications/user` - Get student's applications
- GET `/api/applications/company` - Get company's received applications
- POST `/api/applications` - Submit application (with resume upload)
- PATCH `/api/applications/:id/status` - Update application status

## Environment Variables

### Required Secrets
- `CLERK_PUBLISHABLE_KEY` - Clerk public key
- `CLERK_SECRET_KEY` - Clerk secret key
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `OPENAI_API_KEY` - OpenAI API key

### Frontend Variables (Vite)
- `VITE_CLERK_PUBLISHABLE_KEY` - Exposed to frontend
- `VITE_SUPABASE_URL` - Exposed to frontend
- `VITE_SUPABASE_ANON_KEY` - Exposed to frontend

## File Structure

```
client/
  src/
    components/
      ui/              # Shadcn UI components
      navbar.tsx       # Main navigation
      theme-provider.tsx
      theme-toggle.tsx
      application-dialog.tsx
      protected-route.tsx
    lib/
      clerk.tsx        # Clerk setup and role hooks
      supabase.ts      # Supabase client
      queryClient.ts   # TanStack Query configuration
    pages/
      landing.tsx      # Hero landing page
      jobs.tsx         # Job listing with search/filter
      job-detail.tsx   # Individual job page
      student-dashboard.tsx
      recruiter-dashboard.tsx
      post-job.tsx     # Job posting form
      role-selection.tsx
      not-found.tsx
    App.tsx            # Main app with routes
    index.css          # Tailwind + design system

server/
  lib/
    clerk-middleware.ts  # Clerk auth middleware
    supabase.ts         # Supabase storage helpers
    openai.ts           # AI resume analysis
  routes.ts             # All API endpoints
  storage.ts            # In-memory storage interface

shared/
  schema.ts            # Data models and validation schemas
```

## Design System

### Colors
- Primary: Professional blue (221 83% 53%)
- Success: Green for positive states
- Warning: Orange for pending states
- Error: Red for rejected/error states
- Muted: Low-contrast backgrounds

### Typography
- Font: Inter (primary), JetBrains Mono (code/filenames)
- Headings: Bold, clear hierarchy
- Body: Relaxed leading for readability

### Components
- Cards with subtle elevation
- Hover states with `hover-elevate` utility
- Consistent spacing (p-6, p-8 for cards)
- Responsive grid layouts

## User Flows

### Student Journey
1. Sign up with Clerk (Email or Google)
2. Select "Student" role
3. Browse jobs with search/filters
4. Click job to view details
5. Apply with resume upload (PDF)
6. Receive AI analysis on resume
7. Track applications in dashboard

### Recruiter Journey
1. Sign up with Clerk (Email or Google)
2. Select "Recruiter" role
3. Set up company profile with logo
4. Post job with details and category
5. View applications in dashboard
6. Download resumes
7. Update application status

## AI Resume Analysis
- Powered by OpenAI GPT-5
- Analyzes skills match percentage
- Identifies key strengths
- Provides actionable improvement suggestions
- Runs asynchronously after application submission

## Recent Changes
- **October 18, 2025**: Initial implementation with full MVP features
  - Complete frontend with landing, jobs, dashboards
  - Backend API with Supabase and Clerk integration
  - AI resume analysis with OpenAI GPT-5
  - File uploads for resumes and company logos

## Notes
- All file uploads handled by Supabase Storage
- Authentication uses Clerk with custom role metadata
- In-memory storage for development (easily swappable for PostgreSQL)
- AI analysis runs in background to not block application submission
- Dark mode support throughout the application
