# File Management Frontend

React/Vite client for the File Management System.

## Commands

```powershell
npm install
npm run dev
npm run build
```

The dev server runs on `http://localhost:5173` and proxies `/login` and `/files` to the backend target configured by `VITE_API_TARGET`.

Create `frontend/.env.local` to override the API target:

```text
VITE_API_TARGET=http://127.0.0.1:8001
```
