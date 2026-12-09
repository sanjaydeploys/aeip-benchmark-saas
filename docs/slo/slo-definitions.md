# Service Level Objectives (SLOs)

This document defines the SLOs for the AEIP SaaS platform. Each SLO includes a target, measurement method, and error budget.

## 1. API Availability

- **Objective**: 99.9% of API requests should return a successful response (2xx/3xx) over a 30‑day rolling window.
- **Measurement**: Calculated from Prometheus metric `http_requests_total` with label `status`.
- **Error Budget**: 0.1% downtime (~43 minutes per month).

## 2. API Latency

- **Objective**: 95th percentile of request latency should be ≤ 300 ms over a 30‑day rolling window.
- **Measurement**: Prometheus histogram `http_request_duration_seconds`.
- **Error Budget**: 5% of requests may exceed 300 ms.

## 3. Error Rate

- **Objective**: Less than 0.5% of total requests should result in 5xx server errors over a 30‑day rolling window.
- **Measurement**: `http_requests_total` with label `status="5xx"`.
- **Error Budget**: 0.5%.

## 4. Database Query Success

- **Objective**: 99.5% of database queries complete successfully within 200 ms.
- **Measurement**: Custom metric `db_query_duration_seconds` and `db_query_errors_total`.
- **Error Budget**: 0.5% failure or latency breach.

## 5. Redis Cache Hit Rate

- **Objective**: Cache hit rate ≥ 90% over a 30‑day window.
- **Measurement**: `redis_cache_hits_total` / (`redis_cache_hits_total` + `redis_cache_misses_total`).
- **Error Budget**: Up to 10% miss rate.

## Monitoring & Alerting

- Alerts fire when the error budget consumption exceeds 80% within the current window.
- Dashboards in Grafana visualize SLO burn-down charts and current compliance.

---
*Last updated: 2026-12-09*