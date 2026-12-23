# Roar App

Strict-TypeScript React client for Roar. Discovery and availability use the backend GraphQL read layer; checkout and management writes use REST.

## Validate

```sh
npm ci
npm run typecheck
npm run build
```

Run the development server with `npm run dev`. Vite proxies `/api` and `/graphql` to `http://127.0.0.1:5090`; set `ROAR_API_URL` to override that development proxy target. For the complete MongoDB-backed stack, run `docker compose up --build -d` from the sibling `Roar-api` repository.

Copy `.env.example` to an untracked `.env.local` only when the browser should call a separately running API directly. `VITE_API_BASE_URL` accepts either the API origin or the origin plus `/api`.

## Deploy to Vercel

Import this repository as a Vercel project. Vercel detects Vite; keep the defaults (`npm run build`, output directory `dist`). No production frontend secret or API environment variable is required: `vercel.json` proxies `/api` and `/graphql` to `https://roar-api-e43g.onrender.com`, keeping account cookies first-party in the browser.

If Render assigns a different service URL, update the two destinations in `vercel.json` before deploying. Deploy once, then put the resulting Vercel origin into the Render variables `Frontend__BaseUrl` and `Cors__AllowedOrigins__0` and redeploy the API. The remaining rewrite keeps React hash/deep-link navigation on `index.html` while leaving built assets alone.

Production requests include credentials. The API allows state-changing browser requests only from the exact configured Vercel origin. `VITE_API_BASE_URL` remains available for a deliberately direct local or preview API connection, but the production deployment should use the same-origin Vercel proxy.

The full environment-variable and provider setup is documented in the API repository: [Roar deployment setup](https://github.com/samlucas92/Roar-api/blob/master/docs/deployment-setup.md). Vercel requires no production secrets for the current setup.

The development-only component gallery is available at `/#gallery` and contains representative action, field, status, availability, warning and empty states.
