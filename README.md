# Smart University AI Platform

An academic and career support platform prototype that combines a Next.js frontend with a FastAPI backend. The codebase includes specialized student, study-planning, scheduling, career, research, and RAG knowledge modules.

## Features represented in the codebase

- Student dashboard, onboarding, login, and profile-related screens.
- Academic roadmap and study schedule pages.
- Career and opportunity-related functionality.
- Knowledge-document ingestion and retrieval modules.
- Chat interface with streamed progress events and a structured study/career plan response.
- Backend API documentation through FastAPI / OpenAPI.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy (async) |
| Data | SQLite by default; PostgreSQL-related configuration and `pgvector` dependency are present |
| Supporting services | Redis configuration is present and optional in local development |
| AI modules | Specialized agent modules, orchestration module, RAG chunking/embedding/retrieval modules |

## Repository structure

```text
Smart-University-AI-Platform/
├── backend/
│   ├── app/
│   │   ├── agents/       # Student, study, schedule, career, research and RAG agents
│   │   ├── api/v1/       # FastAPI endpoints
│   │   ├── core/         # Settings, database, security and Redis setup
│   │   ├── db/           # SQLAlchemy models and seed data
│   │   ├── rag/          # Chunking, embeddings and retrieval services
│   │   ├── schemas/      # Request/response schemas
│   │   └── tools/        # Agent tools
│   ├── scripts/
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── app/              # Next.js routes and pages
    ├── lib/              # API client utilities
    ├── package.json
    └── .env.local.example
```

## Run locally

### 1. Backend

From the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

Install dependencies and create your local environment file:

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env`, then replace `SECRET_KEY` with a long random value. Keep `.env` private; it is intentionally ignored by Git.

Start the API from the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Useful local URLs:

- Health check: `http://localhost:8000/health`
- API docs: `http://localhost:8000/api/v1/docs`

The default local database is SQLite and is created as `backend/university_ai.db` when the app starts. The database file is intentionally excluded from this repository.

### 2. Frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm ci
```

Copy `.env.local.example` to `.env.local` if you need to change the backend URL. Then run:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Configuration and security

- Never commit `.env`, `.env.local`, API keys, access tokens, passwords, or local database files.
- Use a unique, randomly generated `SECRET_KEY` outside local development.
- The backend seed script creates demonstration users and sample academic/career data. Treat the seeded credentials and sample data as development-only; do not deploy them as production accounts.
- Configure external integrations only through environment variables.

## Current implementation notes

This repository is a project prototype, not a production deployment. The specialized agent and orchestration modules are present in the backend. However, the current `/chat/message` endpoint builds a plan using helper functions in `backend/app/api/v1/chat.py` and streams simulated agent progress; it does **not currently invoke** `MultiAgentOrchestrator.execute_stream`. The UI therefore demonstrates the intended multi-agent workflow, but the live chat path still needs to be connected to the orchestrator before describing it as fully integrated multi-agent execution.

The project was syntax-checked at the Python source level during repository preparation. Full backend integration tests and a frontend production build have not been run as part of this cleanup.

## Next engineering priorities

1. Connect `/chat/message` to the real orchestrator and pass the authenticated student's ID/context.
2. Add integration tests for authentication, chat streaming, roadmap saving, and schedule saving.
3. Review authorization on all student-specific endpoints before deployment.
4. Replace demo seed credentials and sample institutional content with configurable, clearly documented development fixtures.
5. Add deployment configuration and CI checks after the local workflow is stable.

---

**Status:** Academic/career assistant prototype — frontend and backend source included; production readiness not yet established.
