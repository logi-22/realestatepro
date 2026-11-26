# RealEstatePro Next.js + FastAPI

## Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Admin: http://localhost:3000/admin. Set `NEXT_PUBLIC_API_URL` if the API is hosted elsewhere. This starter uses SQLite; replace it with PostgreSQL for production and add authentication before deployment.