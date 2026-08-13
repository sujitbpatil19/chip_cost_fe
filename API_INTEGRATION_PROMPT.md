# API Integration Prompt

Copy-paste this into Claude Code (in VS Code) to generate the Node.js + Express + MongoDB backend that matches this frontend exactly.

---

## THE PROMPT

```
I have a Next.js 14 frontend that expects a Node.js + Express + MongoDB backend at http://localhost:5000/api.
Build the complete backend to match these exact endpoints and payloads. Every payload shape must match the frontend expectations described below — the frontend axios calls will fail if fields are missing or renamed.

## Stack requirements
- Node.js 18+
- Express 4
- MongoDB (via Mongoose) — connection string in .env as MONGODB_URI
- JWT auth (bcrypt + jsonwebtoken)
- CORS enabled for http://localhost:3000
- express-rate-limit on the /api/copilot endpoint (20 req/min)
- dotenv for config
- Anthropic Claude SDK (@anthropic-ai/sdk) OR Google Gemini for LLM
- OpenAI embeddings OR Google embeddings for RAG vector search

## Folder structure
/server
  /src
    /config
      db.js               MongoDB connection
    /models               Mongoose schemas
      User.js
      Project.js
      Conversation.js
      CostData.js         RAG knowledge base with embeddings
    /routes
      auth.js
      projects.js
      calc.js
      copilot.js
    /calc
      costEngine.js       All cost formulas
      cellLibraryImpact.js Cell Library comparison logic
    /ai
      llm.js              LLM client (Claude/Gemini)
      embeddings.js       Embedding generation
      rag.js              In-memory cosine similarity search
      prompts.js          System prompts
    /middleware
      auth.js             JWT verification
    /seed
      seedCostData.js     Populates knowledge base
      costTables.js       Static cost data
    app.js                Express entry
  package.json
  .env.example

## Required API endpoints (payloads MUST match exactly)

### AUTH
POST /api/auth/register
  body: { email: string, password: string }
  returns: { token: string, user: { id, email } }

POST /api/auth/login
  body: { email: string, password: string }
  returns: { token: string, user: { id, email } }

### PROJECTS
POST /api/projects           (auth required)
  body: { meta: { name: string, tags?: string, description?: string } }
  returns: {
    id: string,
    meta: { name, tags, description },
    inputs: {
      node: '5nm', areaMm2: 400, category: 'ai', volume: 100000,
      teamSize: 40, region: 'us_sv', designMonths: 24,
      packageType: 'cowos', sellingPrice: 500, aiAreaFactor: 0.88
    },
    results: null,
    createdAt: ISO string,
    updatedAt: ISO string
  }

GET /api/projects/:id        (auth required)
  returns: same shape as POST above

GET /api/projects            (auth required)
  returns: array of projects (summary: id, meta.name, updatedAt, results.totalCost)

PUT /api/projects/:id/inputs (auth required)
  body: full inputs object
  returns: updated project

PUT /api/projects/:id/meta   (auth required)
  body: { name?, tags?, description? }
  returns: updated project

DELETE /api/projects/:id     (auth required)
  returns: { ok: true }

### CALCULATIONS
POST /api/calc
  body: { node, areaMm2, category, volume, teamSize, region, designMonths, packageType, sellingPrice }
  returns: {
    outputs: {
      nre: number,
      nreBreakdown: {
        mask: number,
        designLabor: number,
        verifLabor: number,
        ipLicense: number,
        edaCost: number,
        foundryFees: number,
        contingency: number
      },
      diesPerWafer: number,
      yield: number,           // 0-1 (decimal, not percent)
      cpgd: number,            // cost per good die
      cpgdFull: number,        // fully loaded per die
      totalCost: number,
      costCurve: [{ volume: number, ampd: number }],  // 9 points for chart
      breakEvenVolume: number,
      timelineMonths: { low: number, high: number }
    },
    dataSources: { mask: {...}, wafer: {...}, d0: {...} }
  }

POST /api/calc/cell-library-impact
  body: { areaMm2, node, volume, aiAreaFactor }
  returns: {
    impact: {
      baseline: { areaMm2, diesPerWafer, yield, goodDiesPerWafer, costPerGoodDie, totalProductionCost },
      optimized: { areaMm2, diesPerWafer, yield, goodDiesPerWafer, costPerGoodDie, totalProductionCost },
      savingsPerDie: number,
      totalSavings: number,
      savingsPct: number,       // 0-100 (percent)
      areaReductionPct: number  // 0-100 (percent)
    },
    compound: [{ volume: number, savings: number }]  // 4 points: 10K, 100K, 500K, 1M
  }

### AI COPILOT (rate-limited)
POST /api/copilot/query
  body: { query: string, projectState: object, results: object, projectId?: string }
  returns: {
    response: string,
    sources: [{ title: string, url: string }]
  }

GET /api/copilot/history/:projectId
  returns: { messages: [{ role, content, sources, timestamp }] }

## Cost calculation formulas

Implement these in /calc/costEngine.js exactly:

Dies per wafer (Bosch/de Vries):
  DPW = (π × (D/2)²) / S − (π × D) / √(2 × S)
  where D = 300 (mm wafer), S = die area (mm²)

Yield (Poisson):
  Y = e^(−A × D0)
  where A = die area in cm² (= mm²/100), D0 = defect density

Cost per good die:
  CPGD = wafer_cost / (DPW × Yield × 0.95)

NRE:
  designLabor = teamSize × months × (loadedAnnual / 12)
  verifLabor = designLabor × 1.5
  edaCost = teamSize × 0.6 × months × (200000 / 12)
  foundryFees = mask × 0.05
  subtotal = mask + designLabor + verifLabor + ipLicense + edaCost + foundryFees
  contingency = subtotal × 0.15
  NRE = subtotal + contingency

Total project cost:
  TPC = NRE + volume × CPGD_full

Break-even volume:
  V_be = NRE / (sellingPrice − CPGD_full)
  If sellingPrice ≤ CPGD_full, return Infinity

## Cost data by node (seed these into /seed/costTables.js)

Mask costs (USD, mid-point):
  180nm: 150K, 130nm: 225K, 65nm: 400K, 40nm: 700K,
  28nm: 1.5M, 22nm: 2M, 16/14nm: 4M, 10nm: 6.5M,
  7nm: 12.5M, 5nm: 17.5M, 3nm: 25M, 2nm: 32.5M

Wafer costs (300mm, USD):
  180nm: 750, 130nm: 1250, 65nm: 2000, 40nm: 3000,
  28nm: 3750, 22nm: 4750, 16/14nm: 6500, 10nm: 8000,
  7nm: 10500, 5nm: 15500, 3nm: 20000, 2nm: 26000

Defect density D0 (defects/cm², mature):
  180nm: 0.08, 65nm: 0.12, 28nm: 0.17, 16/14nm: 0.20,
  7nm: 0.20, 5nm: 0.20, 3nm: 0.25

Labor loaded (USD/year):
  us_sv: 375K, us_other: 295K, europe: 205K,
  india: 105K, china: 175K, sea: 130K

## AI Copilot (RAG pipeline)

1. On startup, seed script loads cost data documents into MongoDB
   Each doc: { category, node, text, sources, embedding: [] }
   Generate embedding for each text using OpenAI text-embedding-3-small OR Gemini text-embedding-004

2. /api/copilot/query flow:
   - Generate embedding for user query
   - Cosine similarity search over all CostData docs (in-memory, no vector DB needed)
   - Pick top 5 docs
   - Build prompt: system + retrieved context + project state + user query
   - Call Claude/Gemini
   - Return response + list of sources from retrieved docs

3. System prompt for the LLM:
   You are Chip Cost Copilot, an expert on semiconductor project economics.
   Rules:
   - Ground every claim in the provided context. Never invent numbers.
   - Cite sources like (SemiWiki) in parentheses.
   - Be concrete and actionable. Prefer specific alternatives.
   - Keep responses to 2-4 short paragraphs.
   - When useful, mention the Cell Library Impact panel.

## Environment variables (.env)

PORT=5000
MONGODB_URI=mongodb://localhost:27017/chipcost
JWT_SECRET=your-random-secret
ANTHROPIC_API_KEY=sk-ant-xxx  (or GEMINI_API_KEY)
OPENAI_API_KEY=sk-xxx         (or use Gemini embeddings)
CLIENT_URL=http://localhost:3000

## Deliverables

1. All files above with working code
2. package.json with all deps + scripts:
     "dev": "nodemon src/app.js",
     "seed": "node src/seed/seedCostData.js"
3. .env.example
4. README with setup steps (install, start MongoDB, seed, run)
5. Basic test with curl for each endpoint

Verify with:
- POST /api/auth/register → get token
- POST /api/projects with token → get project ID
- POST /api/calc with sample inputs → get numbers matching frontend expectations
- POST /api/copilot/query → get grounded response with sources
```

---

## How to use this prompt

1. **Open Claude Code in VS Code** (or Cursor)
2. **Attach your `/server` folder** (or create it if empty)
3. **Paste the prompt above verbatim**
4. Claude Code will scaffold the entire backend

## After backend is built

1. Copy `.env.example` to `.env`, add your API keys
2. Start MongoDB: `brew services start mongodb-community` (or your OS equivalent)
3. Install deps: `cd server && npm install`
4. Seed the knowledge base: `npm run seed`
5. Run backend: `npm run dev`
6. In your frontend `.env.local`, set `NEXT_PUBLIC_USE_MOCK=false`
7. Restart frontend: `npm run dev`
8. Everything should work end-to-end

## Getting free API keys

**Google Gemini (recommended, fully free)**:
- https://aistudio.google.com/apikey
- Free tier: 15 requests/min, 1M tokens/day
- Handles both LLM and embeddings

**Groq (backup, faster)**:
- https://console.groq.com
- Free tier: 30 req/min
- Only LLM (no embeddings)

## Testing that backend matches frontend

Once backend is running, verify from the browser dev console on your frontend:

```js
// In Chrome DevTools console at localhost:3000
await fetch('http://localhost:5000/api/calc', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    node: '5nm', areaMm2: 400, category: 'ai', volume: 100000,
    teamSize: 40, region: 'us_sv', designMonths: 24,
    packageType: 'cowos', sellingPrice: 500
  })
}).then(r => r.json()).then(console.log)
```

If you see `{ outputs: { nre: ~22000000, totalCost: ~45000000, ... } }`, integration works.
