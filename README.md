# ChipCost — Next.js 14 Frontend

Full frontend scaffold for the Chip Design Cost Estimator hackathon project.

## Stack

- **Next.js 14** (App Router)
- **Redux Toolkit** — global state (project, results, chat, ui)
- **SCSS Modules** — scoped, no Tailwind, no shadcn
- **Recharts** — cost curves, pie charts, bar charts
- **Axios** — API client with interceptors

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Copy env file
cp .env.local.example .env.local

# 3. Optionally enable mock mode (works with no backend)
# Edit .env.local:
NEXT_PUBLIC_USE_MOCK=true

# 4. Run dev
npm run dev
# Open http://localhost:3000
```

## App flow

```
/ (root)                       redirects to /create-project
/create-project                Step 1: Create Project form (one-click)
/project/[id]/inputs           Step 2: Configure inputs (node, area, team, ...)
/project/[id]/output           Step 3: Results + Charts + Cell Library tabs
                               Right-side collapsible AI Copilot
                               Profile menu → Settings → View/Edit Project
```

## Key features implemented

**Layout (no whole-page scrolling):**
- `html, body { overflow: hidden }`
- Only tab content scrolls (`.tabContent { overflow-y: auto }`)
- Chat panel scrolls internally

**Header profile menu:**
- Click avatar → dropdown
- **View Project** → modal with all project details
- **Settings** → modal with View/Edit shortcuts and preferences
- Both actions ultimately show the current project

**Chat panel:**
- Open/close toggle
- Collapsed state shows rotated "AI Copilot" label
- Auto-scrolls to latest message
- Shows source citations under AI replies
- Loading dots while waiting

**Output tabs:**
- **Results** (default): summary tiles, NRE breakdown table, manufacturing metrics
- **Cost Charts**: log-scale line chart, pie chart, bar chart (all Recharts)
- **Cell Library Impact** ⭐: the demo hero — side-by-side comparison, mega savings number, interactive slider, compound bar chart, "how it works" flow, CTA

## Project structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── layout.jsx                # Root layout with Redux provider
│   ├── page.jsx                  # Root redirect
│   ├── create-project/
│   │   ├── page.jsx              # Create form
│   │   └── page.module.scss
│   └── project/[id]/
│       ├── inputs/               # Inputs page
│       └── output/               # Output with tabs
├── components/
│   ├── AppShell.jsx              # Header + main + chat wrapper
│   ├── Header.jsx                # Top bar with profile dropdown
│   ├── ChatPanel.jsx    p         # AI Copilot (collapsible)
│   ├── Modal.jsx                 # Reusable modal
│   ├── ProjectModals.jsx         # View/Edit/Settings modals
│   └── tabs/
│       ├── ResultsTab.jsx        # Default results view
│       ├── CostChartsTab.jsx     # Charts with Recharts
│       └── CellLibraryTab.jsx    # Cell Library Impact (demo hero)
├── store/
│   ├── index.js                  # Store config
│   ├── ReduxProvider.jsx         # Client provider
│   ├── projectSlice.js           # Project state + async thunks
│   ├── resultsSlice.js           # Cost calculations
│   ├── chatSlice.js              # AI Copilot messages
│   └── uiSlice.js                # Modals, active tab
├── api/                          # Axios wrappers — swap mock→real
│   ├── apiClient.js
│   ├── projectApi.js
│   ├── calcApi.js
│   └── copilotApi.js
├── lib/
│   └── format.js                 # $, count, % formatters
└── styles/
    ├── _variables.scss           # Design tokens (Genchip theme)
    ├── _mixins.scss              # Buttons, inputs, panels
    └── globals.scss              # Reset + base
```

## Mock mode

Every API file supports mock mode. Set in `.env.local`:

```
NEXT_PUBLIC_USE_MOCK=true
```

Now the frontend works **without a backend** — projects save to in-memory store, calculations run client-side, AI Copilot returns canned replies. Perfect for building UI before backend is ready.

Switch to real backend:
```
NEXT_PUBLIC_USE_MOCK=false
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
```

## Integrating a real backend

See `API_INTEGRATION_PROMPT.md` — copy-paste this into Claude Code to generate the Node.js/Express/MongoDB backend that matches every endpoint the frontend expects.

## Design tokens

Full Genchip theme in `src/styles/_variables.scss`:
- Navy: `#1F3A5F` (primary)
- Accent: `#4A6FA5`
- Success: `#2D8659` (Cell Library wins)
- Warning: `#C7772E`
- Danger: `#B03A2E`
- Panel: `#F5F5F0`
- Page: `#EAEAE5`
- Font: Consolas / monospace

## What's next

1. **Run it**: `npm install && npm run dev` — see it work end-to-end in mock mode
2. **Build backend**: use `API_INTEGRATION_PROMPT.md`
3. **Turn off mocks**: change one env var, done
4. **Polish**: adjust theme, tweak layouts, add loading states
5. **Deploy**: `vercel deploy` or `next build && next start`
