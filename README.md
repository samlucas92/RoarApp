# Roar App

Strict-TypeScript React client for Roar. Discovery and availability use the backend GraphQL read layer; checkout and management writes use REST.

## Validate

```sh
npm ci
npm run typecheck
npm run build
```

Run the development server with `npm run dev`. Vite proxies `/api` to `http://127.0.0.1:5090`; set `ROAR_API_URL` to override that target. For the complete MongoDB-backed stack, run `docker compose up --build -d` from the sibling `Roar-api` repository.

The development-only component gallery is available at `/#gallery` and contains representative action, field, status, availability, warning and empty states.
