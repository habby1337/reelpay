# ReelPay

Pay-per-film streaming platform. Users buy access to individual titles; admins upload a single MP4 master and the rest of the pipeline handles transcoding, storage and delivery.

Designed to run on a **12 GB RAM**, behind **Nginx** and **Cloudflare** 

## Architecture

```
Admin uploads MP4
       │
       ▼
  Edge API ──► RabbitMQ ──► HLS worker (FFmpeg)
       │                           │
       │                           ▼
       │                           S3
       │                           │
       ▼                           ▼
   MariaDB              Cloudflare Worker (CDN + signed URLs)
       │ ___________________________│
       ▼
  Web frontend (playback)
```

**HLS worker** takes a 4K MP4 and outputs adaptive streams at 2K, 1080p, 720p and 480p, then uploads the renditions to S3.

**Edge API** is memory-capped at 1 GB per container. When a instance crosses ~900 MB, a new one is spun up — keeps the API responsive without blowing the host budget.

**Admin dashboard** (Next.js) handles catalog, users/roles and film uploads. It also surfaces per-container load so you can see what's actually eating RAM.

## Stack

| Layer         | Tech                                                        |
| ------------- | ----------------------------------------------------------- |
| Frontend      | React (Vite), HLS.js                                        |
| Admin         | Next.js, shadcn/ui                                          |
| API           | Node.js, Express, OpenAPI (Zod)                             |
| Transcoding   | FFmpeg in a dedicated worker container                      |
| Storage       | Cloudflare R2 (S3-compatible)                               |
| Delivery      | Cloudflare Worker + signed URLs                             |
| Messaging     | RabbitMQ                                                    |
| DB            | MariaDB                                                     |
| Observability | OpenTelemetry → Prometheus, Grafana, Jaeger                 |
| Infra         | Docker Compose, Traefik (local) / Nginx + Cloudflare (prod) |

Shared types and schemas live in `common/` and are consumed by both API and frontends.

## Repo layout

```
admin-portal/   Admin UI — upload, catalog, users, roles
edge-api/       REST API, auth, film metadata, presigned uploads
web-frontend/   Customer-facing app
transformer/    FFmpeg HLS conversion worker
common/         Shared Zod schemas and types
```

## Local dev

```bash
cp .env.example .env   # fill in DB, S3, RabbitMQ, JWT secrets
docker compose up
```

Traefik routes services on `*.localhost`. Monitoring stack (Grafana, Prometheus, Jaeger) comes up via `docker-compose-monitoring.yaml`.

For local S3, the compose file uses VersityGW instead of R2 — same S3 API, no Cloudflare account needed.

## What this project is about

Most side projects stop at CRUD + a video tag. This one had to deal with:

- **Memory limits** — every container has a budget; the edge API auto-scales before OOM
- **Async transcoding** — upload and playback are decoupled via a message queue
- **Adaptive streaming** — one upload, four renditions, HLS delivery through a CDN
- **Signed URLs** — playback links expire; no public bucket exposure
- **Observability** — metrics and traces wired from day one, not bolted on later

