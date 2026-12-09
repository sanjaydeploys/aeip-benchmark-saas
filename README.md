# AEIP Benchmark SaaS

AEIP Benchmark SaaS is an enterprise‑grade benchmarking platform that allows organizations to run performance tests against their micro‑service architectures. The system provides a multi‑tenant SaaS experience with isolated workloads, real‑time analytics, and extensible APIs.

## Quick Start

```bash
# Clone the repository
git clone https://github.com/sanjaydeploys/aeip-benchmark-saas.git
cd aeip-benchmark-saas

# Install dependencies (Node.js 20+, Python 3.11)
npm ci
pip install -r requirements.txt

# Run the development stack
docker compose up -d
npm run dev   # starts the API server
```

The API will be available at `http://localhost:8000` and the UI at `http://localhost:3000`.

## Tech Stack

- **Backend**: FastAPI (Python) with PostgreSQL and Redis
- **Frontend**: Next.js (React) with TypeScript
- **Infrastructure**: Docker Compose for local development, Kubernetes for production
- **CI/CD**: GitHub Actions, Docker, Helm charts
- **Observability**: Prometheus, Grafana, Loki

## Architecture Overview

A high‑level diagram of the system architecture is available in `docs/architecture/README.md`. In short, the platform consists of:

1. **API Gateway** – Routes external requests to appropriate micro‑services.
2. **Benchmark Engine** – Executes benchmark workloads in isolated containers.
3. **Result Store** – Persists benchmark results in PostgreSQL.
4. **Analytics Service** – Provides real‑time dashboards and reports.
5. **Tenant Management** – Enforces multi‑tenant isolation and quota.

## Contributing

Please see our [contributing guide](docs/guides/contributing.md) for details on the development workflow, coding standards, and how to submit pull requests.

## License

This project is licensed under the MIT License. See the `LICENSE` file for more information.
