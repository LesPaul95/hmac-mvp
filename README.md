MVP: Request-signing example (React client ⇄ Next.js API)

This repo demonstrates HMAC-signed requests with nonce/timestamp, with a Worker handling requests,
and Redis for nonce/session storage. It's a minimal MVP for testing ideas.

Run with Docker Compose (see docker-compose.yml) which starts:
- next-app (Node + Next)
- react-client (Vite)
- redis

Note: This is a minimal example for development only.
