# Wiyaman (වියමන්)

Guided AI marketing tool for Sinhala-speaking women-led home businesses. Research instrument for the guided-AI vs general-purpose-AI study.

Repo: https://github.com/Pawan-Prabhashana/Wiyaman

This is Phase 1: onboarding, the make-a-post flow, caption and description generation, the Sinhala poster, and usage logging. It runs end to end on a mock model with no API key, so you can deploy and click through it before the blind rating picks a real model.

## Run it locally

```bash
npm install
cp .env.example .env.local      # then edit .env.local
npm run dev                     # http://localhost:3000
```

With `LLM_PROVIDER=mock` (the default) and no `DATABASE_URL`, the app runs in preview mode: you can click through onboarding and generate content, and data logging is silently skipped. Connect Neon before real testing so usage is recorded.

## Database (Neon)

1. In the Neon console open your project, go to SQL Editor.
2. Paste the contents of `db/schema.sql` and run it once.
3. Copy the connection string from Connection Details into `DATABASE_URL` in `.env.local` (and later in Vercel).

## Deploy (Vercel)

1. Push this repo to GitHub.
2. In Vercel, New Project, import the repo.
3. Add environment variables: `DATABASE_URL`, `LLM_PROVIDER` (keep `mock` for now).
4. Deploy. Your phone-testable URL is live.

## Switching to a real model

Once your blind rating picks a winner, set in Vercel:

- OpenAI: `LLM_PROVIDER=openai`, `OPENAI_API_KEY=...`, `OPENAI_MODEL=gpt-4o`
- Gemini: `LLM_PROVIDER=gemini`, `GEMINI_API_KEY=...`, `GEMINI_MODEL=gemini-1.5-pro`

No code change. The prompt that makes this the *guided* tool lives in `src/lib/prompt.ts`.

## Assigning study arms

`participants.arm` defaults to `A` (the guided tool). For the comparison arm, set a participant's `arm` to `B` in the database after enrolment, following your randomisation list. Arm B participants use general-purpose ChatGPT, not this app.

## What is where

- `src/lib/prompt.ts` the guided Sinhala prompt (the scientific core)
- `src/lib/llm.ts` provider switch: mock | openai | gemini
- `src/components/Poster.tsx` the client-side Sinhala poster
- `src/app/api/*` participant, generate, log
- `db/schema.sql` the three tables: participants, generations, events
