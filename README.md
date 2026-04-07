# LumenGrid

LumenGrid is a full-stack Virtual Power Plant demo with:

- A FastAPI backend for grid orchestration, stress simulation, and AI-assisted operator chat.
- A React + Vite frontend dashboard for monitoring, controls, logs, and chat.

## Project Structure

- `backend/` FastAPI app, Firestore integration, Vertex AI integration.
- `frontend/` React app (Vite) with API integration to backend.

## Backend API

- `GET /` health check
- `GET /grid/state`
- `GET /grid/log`
- `GET /grid/forecast`
- `POST /grid/orchestrate`
- `POST /grid/stress`
- `POST /grid/reset`
- `POST /grid/simulate`
- `POST /chat/`

## Requirements

- Python 3.13+ (tested with 3.14)
- Node.js 18+
- npm
- Google Cloud project with Vertex AI + Firestore

## Environment Setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Update values for your GCP project and model.
3. Place your service account key JSON in `backend/serviceAccountKey.json`.

## Run Backend (Windows PowerShell)

```powershell
Set-Location "backend"
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

## Run Frontend (Windows PowerShell)

```powershell
Set-Location "frontend"
npm install
npm run dev
```

Open the Vite URL shown in terminal (usually `http://localhost:5173`).

## Demo Flow

1. Open Dashboard.
2. Run `Orchestrate`.
3. Run `Trigger Stress`.
4. Run `Reset Grid`.
5. Run stress simulation using backend route: `POST /grid/simulate`.
6. Ask Chat questions about current grid decisions.

## Security Notes

- Do not commit real secrets.
- `backend/.env` and `backend/serviceAccountKey.json` are intentionally gitignored.

## License

Use your preferred license before publishing.
