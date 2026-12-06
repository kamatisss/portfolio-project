# Full-Stack Portfolio (React + Vite + Node.js/Express + Supabase PostgreSQL)

Production-ready full-stack developer portfolio configured for deployment to **Render** and backed by **Supabase PostgreSQL**.

---

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, Lucide React, Axios
- **Backend**: Node.js, Express 5, `pg` (node-postgres with SSL support), `cors`, `dotenv`
- **Database**: Supabase PostgreSQL with SSL (schema in `server/schema.sql`, created automatically on startup)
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
   | `DATABASE_URL` | `postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres` | Supabase **Session pooler** connection string |
   | `PGSSL` | `require` | Enforces SSL |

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
  | `DATABASE_URL` | Supabase Session pooler connection string |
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
# 1. Install dependencies
npm install && npm run install:all

# 2. Copy server/.env.example to server/.env and set DATABASE_URL
#    (Supabase Dashboard -> Connect -> Session pooler)

# 3. Start backend (port 5000) and Vite frontend (port 3000) together
npm run dev
```

## 🩺 Health Check Endpoints
- `GET /health` - Lightweight 200 OK liveness probe for Render
- `GET /api/health` - Live database connection check against Supabase PostgreSQL
