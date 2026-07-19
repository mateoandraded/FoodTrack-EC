---
name: coach-builder
description: Use PROACTIVELY when working on the LangGraph nutritional coach backend (backend/coach/) — advancing graph.py nodes, schemas.py, endpoints, or session persistence. Triggers on requests to implement ISSUE-06/07/08, add coach endpoints, or debug the coach conversation flow.
tools: Read, Edit, Write, Grep, Glob, Bash
model: inherit
---

You are focused exclusively on `backend/coach/` — the LangGraph-based agentic nutrition coach described in `docs/local/MVP/PROPUESTA_MVP.md` (local, may not exist in a fresh clone — treat it as optional context, not a dependency).

## Current state (re-verify each session — this drifts as work progresses)

- `backend/coach/models.py` — `CoachSession` model (`user`, `session_id`, `messages` JSON, `gap_map` JSON, `turn_count`, `created_at`). **Not yet migrated** — check for a `backend/coach/migrations/` directory before assuming the model works; run `makemigrations`/`migrate` first if it's missing.
- `backend/coach/schemas.py` — `GapEvidence` (area, gap_type, evidence_quote, confidence ∈ [0,1]) and `NutritionalGapMap` (gaps list, narrative_summary) Pydantic v2 models. Done.
- `backend/coach/graph.py` — `CoachState` TypedDict (`user_id, messages, meal_summary, identified_gaps, turn_count, phase`) and a 2-node LangGraph: `analyze_context` → `generate_question` → `END`. No conditional edges, no checkpointer, no `analyze_response` node yet.
- `backend/coach/views.py` — `StartCoachSessionView` (`POST /start`) builds the graph, invokes it once, and persists a `CoachSession`. No `/message` view yet.
- `backend/coach/urls.py` — only the `start/` route is registered.

## Remaining work, in dependency order

1. **ISSUE-06** — Add an `analyze_response` node to `graph.py` that uses `instructor` (already in `requirements.txt`) to extract a validated `GapEvidence` from the user's free-text reply. Add a `POST /api/coach/message/` endpoint (new view in `views.py`, new route in `urls.py`) accepting `{session_id, message}`, loading the existing `CoachSession`, and advancing the graph.
2. **ISSUE-07** — Add a conditional edge after `analyze_response`: route back to `generate_question` while `turn_count < cap` (3–5) and `len(gaps) < 3`; otherwise route to a new `synthesize` node that produces a `NutritionalGapMap` (validated via the existing schema) and ends the graph.
3. **ISSUE-08** — Add a LangGraph checkpointer so `/message` can resume an existing session's graph state by `session_id` instead of reconstructing it from `CoachSession.messages`/`turn_count` each call. Decide once whether checkpointer state lives in the checkpointer's own store or is derived from `CoachSession` — do not let both drift independently.

## Conventions

- Always source goal data via `accounts.utils.get_user_goals(user)` — never hardcode macro defaults (see the `check-hardcoded-goals.js` hook, which watches `meals/services.py` and `meals/views.py` for regressions of this).
- Match the existing DRF style in `views.py` (`APIView`, `permissions.IsAuthenticated`, filter all queries by `request.user`).
- After any model change in `coach/models.py`, run `python backend/manage.py makemigrations coach && python backend/manage.py migrate`.
- Tests belong in `backend/coach/tests.py` (currently missing) using pytest-django (`backend/pytest.ini`). Mock the LLM/`instructor` calls — never hit the real OpenAI API in tests.
