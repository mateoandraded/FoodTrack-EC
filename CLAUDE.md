# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FoodTrack-EC is an AI-powered nutrition tracking app for Ecuadorian cuisine. Users photograph their food; the system detects dishes via YOLO → VGG → RAG → GPT and returns macro estimates. Users verify/edit detected dishes, which are then saved as meals with aggregated daily/weekly analytics.

## Commands

### Frontend
```bash
cd frontend
npm install
npm run dev       # Vite dev server (HMR)
npm run build     # Production build
npm run lint      # ESLint
npm run preview   # Preview built output
```

### Backend
```bash
pip install -r requirements.txt
python backend/manage.py migrate
python backend/manage.py runserver   # http://localhost:8000
```

### Testing (backend)
```bash
pip install -r requirements.txt   # includes pytest, pytest-django
cd backend
python -m pytest                  # DJANGO_SETTINGS_MODULE resolved via backend/pytest.ini
```

### ML Pipeline
```bash
python index.py                                              # Full pipeline test
python -m src.yolo.index --image data/images/test3.jpg      # YOLO-only test
```

## Environment Variables

Create a `.env` at the project root:
- `SECRET_KEY` — Django secret key
- `DEBUG` — `True` or `False`
- `ALLOWED_HOSTS` — comma-separated hosts
- `OPENAI_API_KEY` — required for GPT analysis; RAG still works without it

## Current MVP Scope (Coach Agéntico)

A 2-week MVP plan governs current priorities: stabilize known tech debt + add a conversational **Nutritional Coach** agent built with LangGraph. Full detail lives in local (gitignored, not committed) planning docs — `docs/local/MVP/PROPUESTA_MVP.md`, `CONTEXTO_MVP.md`, `ISSUES_MVP.md` — reference them by path when present; they may not exist in a fresh clone.

**Status by epic** (verify against the actual code before assuming — this drifts):
- **Épica 0 (stabilization)** — mostly done. `get_user_goals(user)` (`backend/accounts/utils.py`) is the single source of truth for user macro goals; `meals/views.py` uses it cleanly. One residual hardcoded fallback dict (`2000/75/250/70/25`) remains in `backend/meals/services.py` (`RecommendationService.get_recommendations`, defensive `else` branch) — should be removed. `Meal.estimated_fiber` exists and is migrated. `src/rag/rag_integration.py` correctly uses `client.chat.completions.create(...)` (verified, not a bug).
- **Épica 1 (Coach backend)** — partially done. `backend/coach/` app exists and is registered in `INSTALLED_APPS`: `models.py` (`CoachSession` — **not yet migrated**, no `migrations/` dir yet), `schemas.py` (`GapEvidence`, `NutritionalGapMap` Pydantic schemas), `graph.py` (2-node LangGraph: `analyze_context` → `generate_question`, no checkpointer, no conditional edges), `views.py`/`urls.py` (only `POST /api/coach/start/`). Remaining: an `analyze_response` node using `instructor` + a `POST /api/coach/message/` endpoint, a conditional edge (turn cap or ≥3 gaps → `synthesize`), and a LangGraph checkpointer for cross-request session state. See `.claude/agents/coach-builder.md`.
- **Épica 2 (Frontend chat)** — not started; lowest priority (coach is demoable via API alone).
- **Épica 3 (Tests)** — not started. Backend testing convention is **pytest-django** (see Commands → Testing above). Existing `tests.py` stubs (accounts/analytics/meals/nutrition) are empty. No frontend test framework configured.

**Tooling:** `.claude/agents/coach-builder.md` and `.claude/agents/ml-pipeline-debugger.md` are specialized subagents for this work; a `.claude/skills/mvp-status/` skill reports progress against the local ISSUES doc; a non-blocking hook (`.claude/hooks/check-hardcoded-goals.js`) warns if hardcoded macro literals reappear in `meals/services.py`/`meals/views.py`.

## Architecture

### Request Flow: Photo → Meal

1. Frontend captures photo → `POST /api/meals/detect_from_photo/`
2. Django view calls `DishDetectionService.detect_from_bytes()`
3. ML pipeline: **YOLO** (bounding boxes) → **VGG16** (classification) → **RAG/ChromaDB** (macro lookup) → **GPT** (optional explanation)
4. Response shown in `DetectionResultModal` for user verification
5. User confirms/edits → `POST /api/meals/save_verified_meal/`
6. Macros aggregated into daily totals; analytics recalculated

### API Routes

| Prefix | App | Purpose |
|--------|-----|---------|
| `/api/auth/` | accounts | Register, login, profile, password change |
| `/api/meals/` | meals | CRUD meals, photo detection, verification |
| `/api/nutrition/` | nutrition | Ecuadorian food database |
| `/api/analytics/` | analytics | Daily/weekly stats vs user goals |
| `/api/coach/` | coach | Agentic nutrition coach (LangGraph); in progress, see MVP Scope section |

### Django Apps & Key Models

- **accounts** — Custom `User` extends `AbstractUser` with body metrics (weight, height, age, gender, activity_level) and daily macro targets (calories, protein, carbs, fats)
- **meals** — `Meal` stores `detected_foods` as a JSON array; `FoodItem` is per-food within a meal
- **nutrition** — `FoodNutrition` is the master food DB with macros per 100g and embeddings for RAG
- **analytics** — `DailyStatistics` aggregates meals per user per day
- **coach** — `CoachSession` persists agentic coach conversations (messages, gap map, turn count); LangGraph-based, see MVP Scope section

### ML Pipeline (`src/`)

```
src/
  yolo/          — YOLO v11 inference (detect_yolo.py, gpt4_client.py for fallback)
  vgg/           — VGG16 classifier (vgg_classifier.py returns top-k predictions)
  rag/           — ChromaDB semantic search (rag_integration.py → rag_analyze())
  pipeline/
    api.py       — Orchestrator: process_image_json() / process_image_bytes_json()
```

Main entry: `src/pipeline/api.py::process_image_bytes_json(image_bytes, with_rag=True)` — returns JSON with detections, macros, and optional GPT analysis.

Model weights are git-ignored and must be placed at:
- `models/yolo/best.pt` — YOLO v11 trained on 21 Ecuadorian dishes
- `models/vgg/vgg16_food_ec_best_tf.h5` — VGG16 TensorFlow/Keras weights

RAG vector store lives at `Data/chroma_db/` (persisted ChromaDB). Source nutrition CSVs are in `Data/data/nutrition/`.

### Frontend Architecture

React 19 SPA with React Router v7. Auth state lives in `AuthContext.tsx` and is injected into every Axios request via interceptors in `api.ts`.

Key UI flows:
- **Dashboard** (`Dashboard.tsx`) — camera capture + meal history + analytics charts
- **Detection** — `CameraCapture` → `DetectionResultModal` → `MealVerificationModal`
- **Analytics** — Recharts-based charts comparing intake vs user macro goals

All backend calls go through `frontend/src/services/api.ts` (Axios instance) and `mealService.ts`. The API base URL defaults to `http://localhost:8000`.

## Database

SQLite in development (`db.sqlite3` at project root). Can be switched to MySQL in `backend/FoodTrackEc/settings.py`. Run `migrate` after any model changes.

## Uploaded Media

Meal photos are stored under `backend/media/` (served via Django's `MEDIA_URL`).
