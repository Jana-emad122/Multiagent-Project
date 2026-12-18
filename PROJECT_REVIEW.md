# Project Review — GitHub Preparation

## Cleanup completed

- Removed `node_modules/`, `.next/`, Python bytecode/cache folders, pytest cache, and local database files.
- Excluded the real backend `.env` file.
- Added a root `.gitignore` to prevent secrets, local databases, dependencies, and generated files from being committed.
- Added backend `.env.example` and frontend `.env.local.example` templates.
- Added a root README with project structure, setup steps, stack, and implementation notes.
- Removed the empty root `package-lock.json`; kept `frontend/package-lock.json`, which matches the frontend app.

## Important findings

### 1. Chat is currently a demo flow, not wired to the orchestrator

`backend/app/api/v1/chat.py` uses `_event_stream()` and `_build_final_plan()` to generate progress messages and a plan. It does not call `MultiAgentOrchestrator.execute_stream()`. The orchestrator implementation exists under `backend/app/agents/orchestrator.py`, but it is not used by this route at present. This is the most important functional gap to address before presenting the chat as a fully working multi-agent system.

### 2. Demo credentials are hard-coded in seed data

`backend/app/db/seed.py` creates demo admin/student accounts with fixed development passwords. Keep these strictly for local demonstration; move credentials to environment variables or disable demo seeding for production before deployment.

### 3. Local environment file contained a secret value

The original archive included `backend/.env` with a populated `SECRET_KEY`. That file was excluded from the cleaned package. If this key has been used in any shared/deployed environment, rotate it. Never upload the original `.env` to GitHub.

### 4. Local database was present

The archive included `backend/university_ai.db`. It was excluded because local database files can contain user or demo records and should not be committed as source.

### 5. Validation scope

All 54 backend Python source files passed Python AST parsing (syntax-level check). This does not prove runtime correctness. A full backend test run and frontend production build remain to be run in a configured development environment.
