# DevOps To-Do App

Full-stack To-Do application built with **React + Vite**, **Django REST Framework**, and **PostgreSQL** for learning DevOps (Docker, CI/CD, AWS, and Kubernetes).

## Project Structure

```text
.
├── backend/                  # Django REST API + pytest suite + Dockerfile
├── frontend/                 # React + Vite + Nginx + Vitest suite + Dockerfile
├── docker-compose.yml        # Local development (builds images from source)
├── docker-compose.prod.yml   # Pulls pre-built images from Docker Hub
└── .env.example              # Environment variables template
```

## Quick Start (Pull Pre-Built Images From Docker Hub)

Anyone can run the app without building from source using the published images (`shakirullah777/devops-backend:v1` and `shakirullah777/devops-frontend:v1`):

1. Copy `.env.example` to `.env` and fill in `SECRET_KEY` and `POSTGRES_PASSWORD`:
   ```bash
   cp .env.example .env
   ```
2. Pull and start all services (`db`, `backend`, `frontend`):
   ```bash
   docker compose -f docker-compose.prod.yml pull
   docker compose -f docker-compose.prod.yml up -d
   ```
3. Open the app:
   - Frontend: `http://localhost:5173`
   - Backend Health Check: `http://localhost:8000/api/health/`

*(To deploy a newer version tag later, set `IMAGE_TAG=v2` in `.env` or run `IMAGE_TAG=v2 docker compose -f docker-compose.prod.yml up -d`.)*

## Local Development (Build From Source)

```bash
cp .env.example .env
docker compose up --build -d
```

## Running Tests

- **Backend** (`backend/`):
  ```bash
  pytest -v
  ruff check .
  ```
- **Frontend** (`frontend/`):
  ```bash
  npm test
  npm run lint
  npm run build
  ```
