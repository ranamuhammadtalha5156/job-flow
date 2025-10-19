# Job Portal Web App - Design Guidelines

## Design Approach

**Selected System:** Material Design with modern SaaS refinements  
**Justification:** Job portals require clear information hierarchy, trustworthy professionalism, and efficient task completion. Material Design's card-based system excels at organizing dense content while maintaining visual clarity. We'll enhance it with contemporary touches from platforms like LinkedIn and Wellfound for a polished, modern feel.

**Core Principles:**
- **Clarity First:** Every element serves a purpose - no decorative clutter
- **Dual-Path Design:** Distinct but harmonious experiences for students and recruiters
- **Trust Through Design:** Professional aesthetics that inspire confidence in both job seekers and employers
- **Action-Oriented:** Clear CTAs and intuitive navigation that guides users to complete tasks

## Core Design Elements

### A. Color Palette

**Primary Colors (Brand Identity):**
- Primary: 221 83% 53% (Confident professional blue)
- Primary Light: 221 70% 65% (Interactive states)
- Primary Dark: 221 83% 42% (Headers, emphasis)

**Dark Mode:**
- Background: 222 47% 11% (Deep navy-black)
- Surface: 217 33% 17% (Cards, elevated elements)
- Surface Variant: 217 25% 21% (Subtle elevation)

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Surface Variant: 220 14% 96%

**Semantic Colors:**
- Success: 142 76% 36% (Application submitted)
- Warning: 38 92% 50% (Pending review)
- Error: 0 72% 51% (Application rejected)
- Info: 199 89% 48% (New job posted)

**Accent (Minimal Use):**
- Accent: 271 76% 53% (Premium features, special badges only)

### B. Typography

**Font Families:**
- Primary: 'Inter' (Headings, UI elements, body text)
- Monospace: 'JetBrains Mono' (Resume filenames, job IDs only)

**Type Scale:**
- Hero Headline: text-5xl md:text-6xl font-bold (Job titles on detail pages)
- Section Headers: text-3xl md:text-4xl font-semibold
- Card Titles: text-xl font-semibold
- Body: text-base leading-relaxed
- Captions: text-sm text-gray-600 dark:text-gray-400
- Labels: text-sm font-medium uppercase tracking-wide

### C. Layout System

**Spacing Primitives:** Use Tailwind units of **4, 6, 8, 12, 16** consistently.
- Component padding: p-6 or p-8
- Section spacing: py-12 md:py-16
- Card gaps: gap-6 or gap-8
- Inline elements: space-x-4

**Container Strategy:**
- Max width: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
- Dashboards: Two-column layout (sidebar + main) on desktop, stacked on mobile
- Job listings: Grid-based (1 column mobile, 2 columns tablet, 3 columns desktop)

### D. Component Library

**Navigation:**
- Top navigation bar with logo, role indicator, and user menu
- Sticky position with backdrop blur on scroll
- Clear "Post Job" (recruiters) or "Browse Jobs" (students) primary action

**Job Cards:**
- Elevated cards (shadow-md hover:shadow-lg transition)
- Company logo (rounded-lg, 48x48px)
- Job title (text-xl font-semibold)
- Company name + location (text-sm with location icon)
- Tags for job type/category (badge components, rounded-full)
- Apply button (primary, prominent) or "View Applications" (recruiter view)
- Posted date (relative time, text-xs)

**Dashboard Components:**
- Stats cards (applications count, jobs posted, views) with icons
- Recent activity feed (timeline component)
- Quick actions panel (elevated, primary CTAs)
- Application status indicators (colored dots + labels)

**Forms:**
- Clean input fields with floating labels
- File upload zones with drag-and-drop visual feedback
- Rich text editor for job descriptions (Tiptap or similar)
- Tag input for skills/categories

**Data Displays:**
- Application table (recruiter view): Avatar, name, applied date, resume link, status
- Responsive: Table on desktop, card list on mobile
- Filters bar above tables (search, category dropdown, date range)

**Resume Analyzer Panel:**
- Expandable accordion below application details
- AI feedback with sections: Skills Match, Strengths, Suggestions
- Visual skill matching bars (percentage indicators)
- Professional tone with helpful insights

### E. Interactions

**Animations:** Minimal, purposeful only.
- Card hover: Subtle lift (translateY(-2px)) with shadow transition
- Button interactions: Scale on active state (scale-95)
- Page transitions: Fade-in content (opacity animation)
- Loading states: Skeleton screens (not spinners) for content

**Feedback:**
- Toast notifications for actions (applied successfully, job posted)
- Inline validation for forms (real-time, below fields)
- Disabled states with reduced opacity and cursor-not-allowed

## Page-Specific Guidelines

**Landing Page (Hero Section):**
- Full-width hero with gradient overlay (primary to primary-dark)
- Background image: Professional workspace or diverse team collaborating
- Centered headline: "Connect Talent with Opportunity"
- Dual CTAs: "Find Jobs" (student) and "Post Jobs" (recruiter)
- Stats bar below hero: "X jobs posted, Y applications, Z companies"

**Job Listing Page:**
- Persistent filter sidebar (categories, job type, location)
- Search bar at top (icon prefix, clear action)
- Grid of job cards with infinite scroll or pagination
- Empty state: Friendly illustration with "No jobs match your filters"

**Recruiter Dashboard:**
- Sidebar navigation (Dashboard, Post Job, Applications, Company Profile)
- Main area: Stats overview cards (total jobs, active applications, views)
- Recent applications table with quick actions (view resume, change status)
- "Post New Job" floating action button (bottom right, mobile)

**Student Dashboard:**
- Applied jobs list (card format with status badges)
- Recommended jobs section (AI-powered, if time permits)
- Profile completion prompt (if incomplete)
- Saved jobs collection

## Images

**Hero Section:** Yes, include large hero image
- Image Description: Modern office space or diverse professionals collaborating, bright and optimistic, professional photography style
- Placement: Full-width background with dark gradient overlay (from bottom) for text legibility
- Treatment: Slightly desaturated for subtle, professional feel

**Company Logos:** Real uploaded images
- Placement: Job cards (top-left), application rows, company profile headers
- Size: 48x48px on cards, 128x128px on profile pages
- Treatment: Rounded containers (rounded-lg), white/light background for dark logos

**Empty States:** Illustrations (use libraries like unDraw)
- "No applications yet" - Illustration of resume/clipboard
- "No jobs found" - Illustration of search/magnifying glass
- Style: Minimalist, single-color illustrations matching primary palette

## Accessibility & Quality

- WCAG AA contrast ratios throughout
- Focus indicators on all interactive elements (ring-2 ring-primary)
- Skip navigation links for keyboard users
- Descriptive alt text for all images
- Semantic HTML structure (proper heading hierarchy)
- Form labels and ARIA attributes

**Dark Mode Consistency:**
- All form inputs styled for dark mode (border colors, backgrounds)
- Proper text contrast in both modes
- Icons and illustrations adapt to theme
- Smooth theme toggle transition

This design creates a **professional, trustworthy platform** that balances visual appeal with functional efficiency, ensuring both students and recruiters can accomplish their goals with minimal friction.