# My assistant

Lịch nhắc việc cá nhân. Backend Express + PostgreSQL (Neon), frontend React + Vite.

## Chạy local
```
cd backend && cp .env.example .env   # điền DATABASE_URL, JWT_SECRET
npm install && npm run dev           # http://localhost:3000
cd frontend && npm install && npm run dev   # http://localhost:5173
```

## Deploy (Render, 1 service)
- Build: `npm run build` · Start: `npm start`
- Biến môi trường: `DATABASE_URL`, `JWT_SECRET`
- Backend tự phục vụ `frontend/dist`.
