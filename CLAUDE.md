# Internship tracker — project context for Claude Code

## What we're building
An AI-powered internship application tracker for undergrads and new grads. This is a full-stack web + mobile app. Think of it as an intelligent career co-pilot: it tracks applications, parses resumes, recommends internships, and assists with auto-applying.

## Tech stack

### Frontend
- **Framework**: Next.js 14 (App Router) with TypeScript
- **Styling**: Tailwind CSS
- **Mobile**: React Native with Expo (build web first, mobile second)
- **State management**: Zustand for client state
- **Data fetching**: TanStack Query (React Query)

### Backend
- **Auth + database + realtime**: Supabase (Postgres under the hood)
- **API**: Next.js API routes (REST), GraphQL considered for v2
- **File storage**: Supabase Storage (resume PDFs/DOCX)
- **Email**: Resend
- **Push notifications**: Firebase Cloud Messaging (FCM)
- **Scheduled jobs**: Vercel Cron

### AI features
- **LLM**: Anthropic Claude API (claude-sonnet-4-20250514) for resume parsing, cover letter generation, match scoring, recommendations
- **Embeddings**: Voyage AI or OpenAI text-embedding-3-small for semantic job matching
- **Vector store**: pgvector extension on Supabase Postgres

### Infrastructure
- **Web hosting**: Vercel
- **Database hosting**: Supabase (managed Postgres)
- **CI/CD**: GitHub Actions
- **Browser extension**: Chrome Extension (Manifest V3)

---

## Project structure to follow

```
/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # Auth pages (login, signup)
│   ├── (dashboard)/            # Main app pages
│   │   ├── dashboard/          # Home dashboard
│   │   ├── applications/       # Application list + kanban
│   │   ├── recommendations/    # Daily "For you" feed
│   │   ├── resume/             # Resume upload + analysis
│   │   ├── interviews/         # Interview prep hub
│   │   └── settings/           # User preferences
│   └── api/                    # API routes
│       ├── applications/
│       ├── resume/
│       ├── recommendations/
│       └── ai/
├── components/                 # Shared UI components
│   ├── ui/                     # Base components (buttons, inputs, etc.)
│   ├── applications/           # Application-specific components
│   ├── resume/
│   └── recommendations/
├── lib/                        # Utilities and clients
│   ├── supabase/               # Supabase client + types
│   ├── anthropic/              # Claude API client
│   └── utils/
├── types/                      # TypeScript type definitions
├── hooks/                      # Custom React hooks
└── extension/                  # Chrome browser extension
```

---

## Database schema (Supabase / Postgres)

### Core tables

```sql
-- Users (extends Supabase auth.users)
create table profiles (
  id uuid references auth.users primary key,
  full_name text,
  university text,
  graduation_year int,
  gpa decimal(3,2),
  major text,
  preferences jsonb,           -- industry, location, role prefs
  created_at timestamptz default now()
);

-- Resumes
create table resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  file_url text,               -- Supabase Storage URL
  parsed_data jsonb,           -- structured extraction: skills, experience, etc.
  embedding vector(1536),      -- for semantic matching
  is_primary boolean default false,
  created_at timestamptz default now()
);

-- Applications
create table applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  company_name text not null,
  role_title text not null,
  location text,
  remote_type text check (remote_type in ('remote', 'hybrid', 'onsite')),
  status text check (status in (
    'bookmarked', 'applied', 'online_assessment', 'phone_screen',
    'interview', 'offer', 'rejected', 'withdrawn'
  )) default 'bookmarked',
  date_applied date,
  deadline date,
  source_url text,
  job_description text,
  match_score int,             -- 0-100 AI match score vs resume
  notes text,
  resume_id uuid references resumes(id),
  cover_letter_id uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Contacts (recruiters, interviewers)
create table contacts (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete cascade,
  name text,
  role text,
  email text,
  linkedin_url text,
  notes text
);

-- Interview rounds
create table interview_rounds (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete cascade,
  round_type text,             -- 'phone', 'technical', 'behavioral', 'final'
  scheduled_at timestamptz,
  outcome text,                -- 'passed', 'failed', 'pending'
  notes text,
  prep_notes text
);

-- Cover letters
create table cover_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  application_id uuid references applications(id),
  content text,
  is_ai_generated boolean default false,
  created_at timestamptz default now()
);

-- Job recommendations (cached from recommendation engine)
create table recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  company_name text,
  role_title text,
  location text,
  remote_type text,
  job_description text,
  source_url text,
  match_score int,
  tier text check (tier in ('reach', 'match', 'safety')),
  deadline date,
  status text check (status in ('unseen', 'saved', 'applied', 'dismissed')) default 'unseen',
  posted_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz default now()
);
```

---

## Key features to build (priority order)

### P1 — Must ship first
1. **Auth** — Supabase email + Google OAuth
2. **Application CRUD** — add, edit, delete applications with all fields
3. **Kanban pipeline** — drag-and-drop status board (bookmarked → offer/rejected)
4. **Dashboard** — stats: total applied, active pipeline, response rate, upcoming deadlines
5. **Deadline alerts** — email reminders at 7d, 3d, 1d before deadline via Resend + Vercel Cron
6. **Search + filter** — full text search, filter by status/location/company
7. **Resume upload** — PDF/DOCX upload to Supabase Storage

### P2 — AI features (build after core is solid)
8. **Resume parsing** — call Claude API to extract structured data from uploaded resume
9. **JD match scoring** — score user's resume against a job description (0–100)
10. **Cover letter generator** — Claude API generates tailored draft, user edits before use
11. **Daily recommendation feed** — "For you" feed of matched internships, swipe-style actions
12. **Email integration** — detect rejection/interview emails from Gmail via OAuth, auto-update status
13. **Interview prep hub** — question bank, STAR format generator, mock interview mode

### P3 — Growth features
14. **Browser extension** — Chrome MV3, auto-fill Greenhouse/Lever forms from stored profile
15. **Auto-apply (assisted)** — form fill + human review gate + confirm submit
16. **Offer comparison** — side-by-side with COL adjustment
17. **Calendar sync** — push deadlines to Google/Apple Calendar

---

## AI integration patterns

### Resume parsing (call on upload)
```typescript
// POST /api/resume/parse
// Send PDF text to Claude, get structured JSON back
const systemPrompt = `You are a resume parser. Extract structured data from the resume text.
Return ONLY valid JSON with this exact schema:
{
  "full_name": string,
  "email": string,
  "phone": string,
  "university": string,
  "graduation_year": number,
  "gpa": number | null,
  "major": string,
  "skills": string[],
  "languages": string[],
  "experience": [{ "company": string, "role": string, "start": string, "end": string, "bullets": string[] }],
  "projects": [{ "name": string, "description": string, "tech": string[] }],
  "education": [{ "institution": string, "degree": string, "year": number }],
  "certifications": string[]
}`;
```

### JD match scoring
```typescript
// Score resume against job description, return 0-100 + missing keywords
const prompt = `Given this resume data and job description, return JSON:
{
  "score": number (0-100),
  "matching_keywords": string[],
  "missing_keywords": string[],
  "strengths": string[],
  "suggestions": string[]
}`;
```

### Cover letter generation
```typescript
// Generate tailored cover letter draft
const prompt = `Write a cover letter for ${role} at ${company}.
Resume data: ${JSON.stringify(resumeData)}
Job description: ${jobDescription}
Tone: professional but genuine. Max 3 paragraphs. Do not fabricate experience.`;
```

---

## Design system

- **Font**: Inter (system fallback acceptable for MVP)
- **Colors**: Neutral grays for base, blue (#185FA5) as primary action color, green for success states, amber for warnings
- **Components**: Build a small shared UI library in `/components/ui/` — Button, Input, Badge, Card, Modal, Toast
- **Kanban board**: Use `@hello-pangea/dnd` for drag and drop (maintained fork of react-beautiful-dnd)
- **Icons**: Lucide React
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Charts**: Recharts for dashboard analytics

---

## Environment variables needed

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Anthropic
ANTHROPIC_API_KEY=

# Resend (email)
RESEND_API_KEY=

# Firebase (push notifications)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Code conventions

- Use TypeScript strictly — no `any` types
- Use `async/await`, never `.then()` chains
- All Supabase queries go through `/lib/supabase/` helper functions, never inline
- All Claude API calls go through `/lib/anthropic/` helper functions
- API routes return `{ data, error }` shape consistently
- Use Zod for all input validation on API routes
- Error boundaries on all major page sections
- Loading skeletons (not spinners) for all async data

---

## First prompt to get started

Once you save this file, open VS Code terminal and run:

```
claude
```

Then paste this as your first message:

> "Read CLAUDE.md thoroughly. Then scaffold the full Next.js 14 project with TypeScript and Tailwind. Set up the folder structure exactly as described, install all dependencies listed, create the Supabase schema SQL file, set up the environment variable template (.env.local.example), and build the auth pages (login + signup) with Supabase email and Google OAuth. Make it look clean and professional using the design system described."

After that lands, your next prompts follow the P1 priority list in order.
