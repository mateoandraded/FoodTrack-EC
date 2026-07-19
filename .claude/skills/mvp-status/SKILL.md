---
name: mvp-status
description: Report current MVP progress by checking coach app completeness (migrations, endpoints, conditional edges), scanning for hardcoded goal literals, and running backend tests if pytest-django is configured. Use when asked "what's left for the MVP" or "check MVP status".
---

Run these checks and report a concise epic-by-epic status summary:

1. **Épica 0 (stabilization)** — grep `backend/meals/services.py` and `backend/meals/views.py` for co-occurrence of the literals `2000`, `75`, `250`, `70` (the old hardcoded-goals fallback). Report any hits as a regression against ISSUE-01. Confirm `backend/meals/migrations/` includes the `estimated_fiber` migration.

2. **Épica 1 (coach backend)**:
   - Check whether `backend/coach/migrations/` exists (is `CoachSession` migrated?).
   - Check `backend/coach/urls.py` for a `message/` route (ISSUE-06 progress) and `backend/coach/graph.py` for a `synthesize` node or conditional edge (ISSUE-07 progress).
   - Check `backend/coach/graph.py` for a checkpointer import (e.g. `MemorySaver`, `SqliteSaver`) as a proxy for ISSUE-08 progress.

3. **Épica 2 (frontend chat)** — check for `frontend/src/services/coachService.ts` and any chat-related page/component.

4. **Épica 3 (tests)** — if `backend/pytest.ini` exists, run `cd backend && python -m pytest -q` and report the pass/fail summary. Check whether `backend/coach/tests.py` exists and has real test bodies (not just the `TestCase` stub).

5. If `docs/local/MVP/ISSUES_MVP.md` exists (it's gitignored/local-only, so it may be absent in a fresh clone), read it and map the findings above onto its ISSUE-01..10 numbering. If it's absent, report status using the epic names only, and note the file wasn't found.

Present the result as a short table or checklist — not a full re-explanation of the MVP proposal.
