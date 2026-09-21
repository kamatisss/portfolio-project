# Full-Stack Portfolio (React + Vite + Node.js/Express + Aiven PostgreSQL)

Production-ready full-stack developer portfolio configured for deployment to **Render** and backed by **Aiven Cloud PostgreSQL**.

---

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, Lucide React, Axios
- **Backend**: Node.js, Express 5, `pg` (node-postgres with SSL support), `cors`, `dotenv`
- **Database**: Aiven Cloud Managed PostgreSQL with SSL
- **Deployment Platform**: Render

---

## 🚀 Deployment Options on Render

### Option A: Unified Full-Stack Service (Recommended - Single Free Web Service)
In this configuration, Express serves both the REST API and the compiled Vite React frontend (`client/dist`) from the same service. This eliminates CORS configuration issues and runs on a single Render instance.

1. **Log in to Render**: Go to [dashboard.render.com](https://dashboard.render.com).
2. **Create New Web Service**: Click **New +** -> **Web Service**.
3. **Connect Repository**: Connect your Git repository.
4. **Configure Settings**:
   - **Name**: `portfolio-fullstack` (or your choice)
   - **Region**: Closest to your database (e.g., Singapore, Frankfurt, Oregon)
   - **Branch**: `main`
   - **Root Directory**: *(Leave empty - uses repo root)*
   - **Runtime**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
5. **Add Environment Variables** (in Render Dashboard -> Environment):
   | Key | Value | Description |
   |---|---|---|
   | `NODE_ENV` | `production` | Enables production mode |
   | `PORT` | `10000` *(Render sets this automatically)* | Port Express listens on |
   | `PGHOST` | `pg-xxxx.aivencloud.com` | Aiven DB Host |
   | `PGPORT` | `20695` | Aiven DB Port |
   | `PGUSER` | `avnadmin` | Aiven DB Username |
   | `PGPASSWORD` | `your_aiven_password` | Aiven DB Password |
   | `PGDATABASE` | `defaultdb` | Aiven Database Name |
   | `PGSSL` | `require` | Enforces SSL for Aiven DB |

---

### Option B: Decoupled Architecture (Static Site + Web Service)

#### 1. Backend Web Service (`server/`):
- **Name**: `portfolio-backend`
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/health`
- **Environment Variables**:
  | Key | Value |
  |---|---|
  | `NODE_ENV` | `production` |
  | `CLIENT_URL` | `https://your-frontend-site.onrender.com` |
  | `PGHOST` | `pg-xxxx.aivencloud.com` |
  | `PGPORT` | `20695` |
  | `PGUSER` | `avnadmin` |
  | `PGPASSWORD` | `your_aiven_password` |
  | `PGDATABASE` | `defaultdb` |
  | `PGSSL` | `require` |

#### 2. Frontend Static Site (`client/`):
- **Name**: `portfolio-frontend`
- **Root Directory**: `client`
- **Build Command**: `npm run build`
- **Publish Directory**: `dist`
- **Environment Variables**:
  | Key | Value |
  |---|---|
  | `VITE_API_BASE_URL` | `https://portfolio-backend.onrender.com` |

---

## 💻 Local Development

```bash
# 1. Install all dependencies and build
npm run build

# 2. Start backend server (runs on port 5000)
npm run server

# 3. In another terminal, start Vite frontend (runs on port 5173/3000)
npm run dev:client
```

## 🩺 Health Check Endpoints
- `GET /health` - Lightweight 200 OK liveness probe for Render
- `GET /api/health` - Live database connection check against Aiven PostgreSQL
