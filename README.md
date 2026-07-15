# brighttest

Split frontend/backend app.

## Local run (recommended)
From the repo root:

1) Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

2) Frontend (Vite/React)
```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

## Project roots
- Frontend root: `frontend/`
  - Dev server: `npm run dev` (Vite)
- Backend root: `backend/`
  - API: FastAPI app in `backend/main.py`

## Environment assumptions
- No `.env` is required for startup.
- Backend CORS is permissive (`allow_origins=["*"]`), so the frontend can call the backend directly from the browser.

## Browser preview / reachability
- Ensure the backend is reachable at `http://localhost:8000` (or the BrightWorks preview equivalent) because the frontend calls `/api/todos`.
- The frontend dev server listens on `0.0.0.0` (port 5173) so it can be accessed from the preview browser.

## Test suite
- Backend: `cd backend && pytest`
- Frontend: `cd frontend && npm test`
