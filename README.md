# API Gateway

A simple Node.js (TypeScript + Express) API Gateway providing:

- Centralized JWT Authentication (permissive attach; routes can enforce)
- Per-user (or IP) Rate Limiting (token bucket, in-memory)
- Service Health Checks with basic failover (random healthy instance)
- Reverse proxy routing: `/api/:service/*` -> healthy backend instance

## Environment Variables
See `.env.example`.

## Running (Development)

1. Install dependencies:
```
npm install
```
2. Copy env file:
```
cp .env.example .env
```
3. Start mock services (in separate terminals or background):
```
node services/service-a.js
node services/service-b.js
```
4. Start gateway:
```
npm run dev
```

## Issue a JWT for testing
```
POST http://localhost:3000/_gateway/dev/token
{ "userId": "alice", "role": "user" }
```
Response: `{ "token": "..." }`

Use header:
```
Authorization: Bearer <token>
```

## Test Proxy
```
GET http://localhost:3000/api/service-a/data
GET http://localhost:3000/api/service-b/data
```

## Rate Limiting
Default 60 req/min per user (or per IP if unauthenticated). When exceeded: HTTP 429.

## Health Endpoint
```
GET http://localhost:3000/_gateway/health
```
Displays gateway status and each configured service's healthy/unhealthy URLs.

## Failover
If a service instance becomes unhealthy (its `/health` endpoint fails), it is removed from selection until next successful check. If none healthy => 503.

## Notes / Improvements
- In-memory rate limiting & health state: for production use Redis or distributed store.
- JWT dev route should be removed or secured.
- Add circuit breaking / retries for robustness.
- Add structured logging & metrics.
