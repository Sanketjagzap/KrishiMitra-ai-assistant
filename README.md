# KrishiMitra — Multilingual MCP-Based AI Farmer Assistant

**KrishiMitra** is a full-stack TypeScript AI farming assistant for Indian farmers built with **React**, **Node.js / Express**, **MySQL 8+**, the **OpenAI Responses API**, and the official **Model Context Protocol (MCP) TypeScript SDK**.

Instead of behaving like a generic chatbot, KrishiMitra operates as an **MCP-backed AI agent**: the backend discovers live tools from a separate MCP server, passes their schemas to the OpenAI Responses API, executes validated MCP `function_call` invocations against MySQL, and synthesizes grounded multilingual answers in **English**, **Hindi (हिंदी)**, or **Marathi (मराठी)**.

---

## Architecture Overview

```text
React + Vite + Tailwind Client (port 5173)
        │  REST / JSON (Axios)
        ▼
Express + TypeScript Backend (port 5000)
   ├── OpenAI Responses API (function calling / optional remote MCP)
   └── Official MCP Client (StdioClientTransport / StreamableHTTPClientTransport)
                │  JSON-RPC over stdio (default) or Streamable HTTP
                ▼
Separate MCP Server (`mcp-server/`, official @modelcontextprotocol/sdk)
   ├── 10 Required + 3 Controlled CRUD/Stats Tools (Zod validated)
   ├── Read-Only MySQL Pool (READ ONLY transactions for search/reports)
   └── Write MySQL Pool (validated INSERT/UPDATE/DELETE operations)
                │  Parameterized SQL (no unrestricted SQL tool)
                ▼
MySQL 8+ Database (`krishimitra_db`, utf8mb4 for English/Hindi/Marathi)
```

---

## Project Structure

```text
AIMCP/
├── client/                  # React + TypeScript + Vite + Tailwind CSS + Lucide + Axios
│   └── src/
│       ├── components/      # Header, Sidebar, Logo, Modal
│       ├── hooks/           # useSystemHealth
│       ├── pages/           # Dashboard, AI Assistant, Reports, Knowledge DB, History, Settings
│       ├── services/        # Typed Axios API layer
│       ├── types/           # Frontend TypeScript interfaces
│       ├── App.tsx
│       └── main.tsx
├── server/                  # Node.js + Express + TypeScript backend
│   └── src/
│       ├── config/          # Environment & MySQL connection pool
│       ├── controllers/     # REST API controllers (Zod validated)
│       ├── middleware/      # Centralized JSON error handler
│       ├── routes/          # /api/* routes
│       ├── services/        # MCP Client, OpenAI Responses API Agent, Language Detection
│       ├── types/           # Shared backend types
│       └── index.ts
├── mcp-server/              # Dedicated Model Context Protocol server
│   └── src/
│       ├── database/        # Separated read-only & write pools, safe parameterized query helpers
│       ├── tools/           # All MCP tools + multilingual alias resolver
│       └── index.ts         # Stdio (default) & Streamable HTTP (--http) server entry
├── database/
│   ├── schema.sql           # MySQL 8+ schema (`krishimitra_db`, 8 normalized tables)
│   └── seed.sql             # Sample EN/HI/MR data (Onion, Wheat, Soybean, Tomato, Cotton)
├── .env.example
├── package.json             # Convenient root scripts
└── README.md
```

---

## MCP Tools Exposed by `mcp-server`

| # | Tool Name | Access | Purpose |
|---|-----------|--------|---------|
| 1 | `search_crop_knowledge` | Read-Only | Search crops by name (with EN/HI/MR aliases), season, or keyword |
| 2 | `search_crop_diseases` | Read-Only | Search diseases by crop, name, or symptoms |
| 3 | `search_fertilizer_information` | Read-Only | Search fertilizers by crop, nutrient, or name |
| 4 | `search_weather_guidance` | Read-Only | Search weather-related advisories by crop or condition |
| 5 | `get_farming_recommendations` | Read-Only | Retrieve structured recommendations for a crop or problem |
| 6 | `save_farmer_query` | Write | Persist farmer question, languages, AI answer, and tool trace |
| 7 | `get_farmer_query_history` | Read-Only | Retrieve saved farmer queries with filters |
| 8 | `add_farming_knowledge` | Write | Validate & insert a new record into any knowledge table |
| 9 | `generate_database_report` | Read-Only | Generate live MySQL statistics and tabular report data |
| 10 | `search_all_knowledge` | Read-Only | Cross-search across all 6 farming knowledge tables |
| + | `get_dashboard_stats` | Read-Only | Live KPI counts, language distribution, recent items |
| + | `update_farming_knowledge` | Write | Validate & update an existing record by category and ID |
| + | `delete_farming_knowledge` | Write | Delete a record by validated category and ID |

No unrestricted SQL execution tool is ever exposed to the AI agent.

---

## Safety & Accuracy Principles

- **Zero fabricated farming facts**: The agent must invoke MCP search tools before answering and explicitly reports when database coverage is insufficient.
- **No unsafe chemical dosages**: Seed data and system instructions avoid unverified pesticide dosages and direct farmers to confirm diagnoses/treatments with a local agricultural officer or **Krishi Vigyan Kendra (KVK)**.
- **Graceful API-key-missing mode**: If `OPENAI_API_KEY` is empty:
  - Dashboard statistics work normally.
  - Knowledge Database CRUD works normally.
  - Database Reports work directly from MySQL via MCP (without AI narrative summary).
  - AI Chat clearly prompts the developer to configure `OPENAI_API_KEY` — **never** returns a fake AI answer.
- **Original content preserved**: Database records retain their original `language_code` (`en`, `hi`, `mr`) and are never destructively translated.

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** v20+ (verified on v22.19.0)
- **MySQL 8+** server running locally or remotely
- **OpenAI API Key** (optional for initial DB/Dashboard/CRUD/Reports exploration; required for live AI chat)

### 2. Initialize MySQL Database
Run both SQL scripts against your MySQL 8+ instance:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

*(Optionally create a dedicated read-only MySQL user with `SELECT` privileges on `krishimitra_db.*` and configure `MYSQL_READ_USER` / `MYSQL_READ_PASSWORD` in `.env`.)*

### 3. Configure Environment
Copy `.env.example` to `.env` in the workspace root and fill in your credentials:

```bash
copy .env.example .env
```

```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
PORT=5000

MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=krishimitra_db

MCP_SERVER_URL=
```

### 4. Install Dependencies & Build
```bash
npm run install:all
npm run build
```

*(Note: Build `mcp-server` before starting `server`, because the backend spawns `mcp-server/dist/index.js` over stdio by default.)*

### 5. Run the Application

In **Terminal 1** (Backend + auto-spawned stdio MCP server):
```bash
npm run dev:server
```

In **Terminal 2** (Frontend Vite dev server):
```bash
npm run dev:client
```

Open **http://localhost:5173** in your browser.

#### Optional: Running the MCP Server Standalone over Streamable HTTP
```bash
npm --prefix mcp-server run start:http
```
Then set `MCP_SERVER_URL=http://localhost:5050/mcp` in `.env`. If the URL is publicly accessible, you can also set `MCP_USE_REMOTE_TOOL=true` to use the OpenAI Responses API built-in remote MCP tool configuration directly.

---

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | API, MySQL, MCP connection + tool list, and OpenAI key status |
| `GET` | `/api/mcp/tools` | Live discovered MCP tools catalog |
| `GET` | `/api/dashboard/stats` | Live MySQL counts, language distribution, recent queries & knowledge |
| `POST` | `/api/chat` | OpenAI Responses API + MCP tool-calling multilingual chat |
| `GET` | `/api/conversations` | Grouped conversation history list |
| `POST` | `/api/reports/generate` | Live MySQL report via MCP (+ optional AI narrative summary) |
| `GET` | `/api/queries` | Searchable/filterable saved farmer queries |
| `GET` | `/api/knowledge` | List & search records (`?category=crop\|disease\|fertilizer\|pest\|weather\|recommendation`) |
| `POST` | `/api/knowledge` | Create record via MCP `add_farming_knowledge` |
| `PUT` | `/api/knowledge/:id` | Update record via MCP `update_farming_knowledge` |
| `DELETE` | `/api/knowledge/:id?category=...` | Delete record via MCP `delete_farming_knowledge` |
| `GET` | `/api/crops` | All crop records |
| `GET` | `/api/diseases` | All disease records |
| `GET` | `/api/fertilizers` | All fertilizer records |

---

## Example Multilingual Questions

- **English**: `My onion leaves are turning yellow. What should I do?`
- **Marathi**: `माझ्या कांद्याच्या पिकाची पाने पिवळी पडत आहेत, काय करावे?`
- **Hindi**: `गेहूं की फसल में कौन सा खाद इस्तेमाल करना चाहिए?`
