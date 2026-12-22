# PAM: Learn anything. Out loud.

PAM is a real-time AI teaching platform. You build your own AI tutor ("companion") for any topic, pick its voice and teaching style, and learn by **talking** to it in a live voice conversation.

**Live demo:** [ai-tutor-murex-chi.vercel.app](https://ai-tutor-murex-chi.vercel.app)

![PAM landing page](docs/screenshots/landing.png)

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [How to use PAM](#how-to-use-pam)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Run it locally](#run-it-locally)
- [Deploy to Vercel](#deploy-to-vercel)
- [Cost and abuse guardrails](#cost-and-abuse-guardrails)
- [Project structure](#project-structure)

---

## Features

- **Build AI companions**: choose a subject, a topic, a male or female voice, and a formal or casual teaching style.
- **Live voice lessons**: speak naturally; the companion explains step by step and checks that you are following.
- **Live transcript**: the conversation appears as chat bubbles while you talk.
- **Learning journey**: see completed lessons, companions created and your recent sessions.
- **Search and filter**: find companions by name, topic or subject.
- **Plans and billing (demo)**: a pricing page powered by Clerk Billing, running in test mode so no real money is ever charged.
- **Secure accounts**: sign in with email or Google. Every user only ever sees their own companions and history.
- **Responsive, Apple-inspired design**: works on desktop and mobile.

## Screenshots

| Landing page | Mobile |
| --- | --- |
| ![Landing](docs/screenshots/landing-full.png) | ![Mobile](docs/screenshots/mobile.png) |

| Pricing (demo billing) | Sign in |
| --- | --- |
| ![Pricing](docs/screenshots/pricing.png) | ![Sign in](docs/screenshots/sign-in.png) |

<!--
  Add screenshots of the signed-in app here, for example:
  | Dashboard | Voice session |
  | --- | --- |
  | ![Dashboard](docs/screenshots/dashboard.png) | ![Session](docs/screenshots/session.png) |

  To add a demo video: edit this README on github.com and drag an .mp4 file into the editor,
  GitHub uploads it and inserts a playable video link.
-->

## How to use PAM

1. **Create an account**: click **Get started** and sign up with email or Google.
2. **Build a companion**: go to **Companions → New**. Give it a name (e.g. *Aero the Flight Tutor*), pick a subject, describe what it should teach (e.g. *how airfoils generate lift*), then choose a voice, style and session length.
3. **Start a session**: open the companion and press **Start session**. Allow microphone access when the browser asks.
4. **Talk**: ask questions, answer the tutor's questions, interrupt whenever you like. Use the mic button to mute yourself.
5. **Finish**: press **End session**, or let it end automatically when the session time is up.
6. **Track progress**: **My Journey** shows how many lessons you completed and lets you jump back into any companion.

> Free accounts can create up to 10 companions and start 3 voice sessions per day, up to 10 minutes each.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) (App Router, Server Components, Server Actions) with TypeScript |
| Styling | [Tailwind CSS 3](https://tailwindcss.com/), Radix UI primitives, [Lucide](https://lucide.dev/) icons, Lottie |
| Authentication and billing | [Clerk](https://clerk.com/) (sign-in, user profile, Clerk Billing) |
| Database | [Supabase](https://supabase.com/) Postgres with Row Level Security |
| Voice AI | [Vapi](https://vapi.ai/): Deepgram speech-to-text, OpenAI GPT-4o mini, ElevenLabs voices |
| Forms | React Hook Form and Zod |

## How it works

```
Browser ──(page request)──▶ Next.js middleware ──▶ Server Component ──▶ Supabase (Postgres + RLS)
   │                       (Clerk checks login)    (renders the page)    (only your rows come back)
   │
   └──(voice, WebRTC)──▶ Vapi ──▶ Deepgram (speech → text) ──▶ GPT-4o mini (reply) ──▶ ElevenLabs (text → speech)
```

- **Pages** are rendered on the server. The middleware makes sure you are signed in before any private page runs.
- **Data** is read and written through server actions. Each request to Supabase carries your Clerk session token, and Row Level Security in the database only allows access to rows that belong to you.
- **Voice sessions** run directly between your browser and Vapi over WebRTC. When a session ends, it is saved to your history.

## Run it locally

### 1. Prerequisites

- Node.js 18.18 or newer, and npm
- Free accounts on [Clerk](https://clerk.com/), [Supabase](https://supabase.com/) and [Vapi](https://vapi.ai/)

### 2. Clone and install

```bash
git clone https://github.com/PAM-cake/ai_saas.git
cd ai_saas
npm install
```

### 3. Add your environment variables

```bash
cp .env.example .env.local
```

Then fill in `.env.local`:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk dashboard → API keys |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_VAPI_WEB_TOKEN` | Vapi dashboard → API Keys → **Public** key |

The Clerk URL variables can stay as they are in `.env.example`.

### 4. Connect Clerk to Supabase

Supabase needs to trust Clerk's session tokens:

1. In the Clerk dashboard, open **Integrations → Supabase** and activate it. Copy the Clerk domain it shows.
2. In Supabase, open the **Third-Party Auth** settings under **Authentication**, add **Clerk** and paste that domain.

See Clerk's [Supabase integration guide](https://clerk.com/docs/integrations/databases/supabase) if the menus have moved.

### 5. Create the database tables

Run this in the Supabase **SQL Editor**:

```sql
create table public.companions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subject text not null,
  topic text not null,
  voice text not null,
  style text not null,
  duration integer not null,
  author text not null,                       -- Clerk user id
  created_at timestamptz not null default now()
);

create table public.session_history (
  id uuid primary key default gen_random_uuid(),
  companion_id uuid references public.companions (id) on delete cascade,
  user_id text not null,                      -- Clerk user id
  created_at timestamptz not null default now()
);

alter table public.companions enable row level security;
alter table public.session_history enable row level security;

-- Users can only see and change their own companions
create policy "own companions" on public.companions
  for all to authenticated
  using ((auth.jwt() ->> 'sub') = author)
  with check ((auth.jwt() ->> 'sub') = author);

-- Users can only see and add their own session history
create policy "own sessions" on public.session_history
  for all to authenticated
  using ((auth.jwt() ->> 'sub') = user_id)
  with check ((auth.jwt() ->> 'sub') = user_id);
```

### 6. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server (Turbopack) |
| `npm run build` | Create a production build (also type-checks and lints) |
| `npm run start` | Run the production build |
| `npm run lint` | Lint the code |

### Optional: billing demo

To show the pricing page, enable **Billing** in the Clerk dashboard and create plans. In a Clerk development instance, payments run in test mode: use the card `4242 4242 4242 4242` with any future date and any CVC.

## Deploy to Vercel

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), import the repository. The framework is detected automatically.
3. Add every variable from `.env.local` under **Settings → Environment Variables**.
4. Click **Deploy**.
5. In the Vapi dashboard, open your public key and restrict **Origins** to your Vercel URL (and `http://localhost:3000` for local development), so the key only works from your site.

## Cost and abuse guardrails

Voice minutes are the only thing that costs money, so the app limits them:

| Guardrail | Default | Where |
| --- | --- | --- |
| Maximum length of one session | 10 minutes | `MAX_SESSION_MINUTES` in `constants/index.ts` |
| Hang up after silence | 30 seconds | `SILENCE_TIMEOUT_SECONDS` |
| Voice sessions per user per day | 3 | `MAX_SESSIONS_PER_DAY` |
| Free companions per user | 10 | `FREE_COMPANION_LIMIT` |
| Call stops when the user leaves the page | always | `components/CompanionComponent.tsx` |

On Vapi, keep **auto-reload** off and use prepaid credits only, so usage can never turn into an unexpected bill.

## Project structure

```
app/                     Pages (Next.js App Router)
  page.tsx               Landing page (signed out) and dashboard (signed in)
  companions/            Library, companion builder ("new") and voice session ("[id]")
  my-journey/            Profile, stats and history
  subscription/          Pricing page (Clerk Billing)
  sign-in/, sign-up/     Clerk authentication pages
components/              UI components (cards, lists, form, voice session, navbar)
lib/actions/             Server actions: all database reads and writes
lib/supabase.ts          Supabase client that sends the Clerk session token
lib/utils.ts             Voice assistant configuration and helpers
constants/               Subjects, voices, limits
middleware.ts            Protects private routes with Clerk
```
