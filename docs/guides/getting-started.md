# Getting Started

This guide walks you through setting up a development environment for the AEIP Benchmark SaaS platform.

## Prerequisites

- **Git** (2.30+)
- **Node.js** (20.x) and **npm** (8.x)
- **Python** (3.11) and **pip**
- **Docker** (24.x) and **Docker Compose**
- **Make** (optional, for convenience scripts)

## Clone the Repository

```bash
git clone https://github.com/sanjaydeploys/aeip-benchmark-saas.git
cd aeip-benchmark-saas
```

## Install Dependencies

### Backend (Python)

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend (Node.js)

```bash
npm ci
```

## Run the Services Locally

The project uses Docker Compose to spin up supporting services (PostgreSQL, Redis, Prometheus, Grafana).

```bash
# Start the infra stack
docker compose up -d

# Run the FastAPI backend
uvicorn app.main:app --reload --port 8000

# In another terminal, start the Next.js UI
npm run dev
```

The API will be reachable at `http://localhost:8000/api/v1/` and the UI at `http://localhost:3000`.

## Verify the Installation

Open your browser and navigate to the UI. You should see the dashboard login screen. You can also test the health endpoint:

```bash
curl http://localhost:8000/health
```

You should receive a JSON response confirming the service is healthy.

## Running Tests

```bash
# Backend tests
pytest tests/

# Frontend tests
npm run test
```

## Next Steps

- Explore the API documentation at `http://localhost:8000/docs`.
- Read the [Architecture Overview](docs/architecture/README.md) to understand component interactions.
- Follow the [Contribution Guide](docs/guides/contributing.md) to start contributing.
