# Networking Agent

A React web app that helps you find the right people to reach out to at any company — and drafts personalized LinkedIn outreach messages for each one automatically.

![Networking Agent](https://img.shields.io/badge/Built%20with-React%20%2B%20Claude-6366f1?style=flat-square)

---

## What it does

1. **Finds people** — searches LinkedIn via Google (SerpAPI) for people matching your target role and company
2. **Drafts messages** — uses Claude AI to write a short, personalized outreach message for each person
3. **Finds emails** — looks up work emails via Hunter.io where available
4. **Saves drafts** — optionally saves directly to Gmail as a draft (one click)
5. **Copy to clipboard** — copy any message instantly for use in LinkedIn DMs

### Filters
Narrow your search by location, school/university, seniority level, and custom keywords.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Search | SerpAPI (Google Search) |
| AI drafting | Anthropic Claude (`claude-haiku-4-5`) |
| Email lookup | Hunter.io |
| Gmail integration | Gmail MCP + Google OAuth2 |

---

## Getting started

### 1. Clone the repo

```bash
git clone https://github.com/Sanjana9702/Networking-Agent.git
cd Networking-Agent
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example file and fill in your API keys:

```bash
cp .env.example .env
```

Open `.env` and add your keys:

```env
# SerpAPI — server-side only (get free key at serpapi.com)
SERPAPI_KEY=your_serpapi_key

# Anthropic Claude API — server-side only
ANTHROPIC_API_KEY=your_anthropic_api_key

# Google Custom Search (fallback if SerpAPI is unavailable)
VITE_GOOGLE_API_KEY=your_google_api_key
VITE_GOOGLE_CSE_ID=your_cse_id

# Hunter.io email lookup
VITE_HUNTER_API_KEY=your_hunter_api_key

# Google OAuth2 (for Gmail Save Draft feature)
VITE_GOOGLE_OAUTH_CLIENT_ID=your_oauth_client_id
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## API keys — where to get them

| Key | Where |
|---|---|
| `SERPAPI_KEY` | [serpapi.com](https://serpapi.com) — free tier: 100 searches/month |
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) |
| `VITE_GOOGLE_API_KEY` | [Google Cloud Console](https://console.cloud.google.com) → Enable Custom Search API |
| `VITE_GOOGLE_CSE_ID` | [Programmable Search Engine](https://programmablesearchengine.google.com) → add `linkedin.com/in/*` as a site |
| `VITE_HUNTER_API_KEY` | [hunter.io/api-keys](https://hunter.io/api-keys) — free tier: 25 lookups/month |
| `VITE_GOOGLE_OAUTH_CLIENT_ID` | Google Cloud Console → OAuth 2.0 Client ID → set redirect URI to `http://localhost:5173` |

> **Note:** `SERPAPI_KEY` and `ANTHROPIC_API_KEY` are never exposed to the browser — they stay server-side via Vercel serverless functions (or the Vite dev plugin locally).

---

## Deploying to Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import this repo
3. Vercel auto-detects Vite — click **Deploy**
4. Go to **Settings → Environment Variables** and add all 6 keys from above
5. **Redeploy** — your app is live!

---

## Project structure

```
networking-agent/
├── api/
│   ├── serp.js          # Vercel function — SerpAPI proxy (keeps key server-side)
│   └── claude.js        # Vercel function — Anthropic proxy (keeps key server-side)
├── src/
│   ├── App.jsx           # Main app — search orchestration + state
│   ├── components/
│   │   ├── SearchForm.jsx    # Company + role inputs
│   │   ├── FilterPanel.jsx   # Advanced filters (location, school, seniority)
│   │   ├── ResultsQueue.jsx  # Card grid
│   │   └── PersonCard.jsx    # Individual result card with editable message
│   └── services/
│       ├── googleSearch.js   # LinkedIn search via SerpAPI / Google CSE
│       ├── claude.js         # Claude outreach message drafting
│       ├── hunter.js         # Hunter.io email lookup
│       └── gmail.js          # Gmail MCP + OAuth2 flow
├── .env.example          # Template — copy to .env and fill in keys
└── vercel.json           # Vercel deployment config
```

---

## Security

- `.env` is gitignored — your keys are never committed
- `SERPAPI_KEY` and `ANTHROPIC_API_KEY` are server-side only (no `VITE_` prefix)
- Client-side keys (Hunter.io, Google CSE) are scoped to specific APIs only
