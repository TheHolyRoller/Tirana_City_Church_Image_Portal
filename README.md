# Tirana City Church Image Portal

Next.js App Router project on vinext and Cloudflare Workers. Google sign-in protects a gallery backed by the R2 bucket `tirana-city-church-image-portal`.

## Setup

1. Copy `.dev.vars.example` to `.dev.vars` and fill in the Google OAuth values.
2. Install dependencies and start the local server:

```bash
npm install
npm run dev
```

3. Open the local URL printed by Vite.

## Google OAuth

Add these values to the Google Cloud OAuth client:

- Authorized JavaScript origins: the local origin and the deployed Worker origin
- Authorized redirect URIs: `{origin}/api/auth/callback/google`

Keep any existing origins and redirect URIs already used by other apps.

## Scripts

- `npm run dev` starts the vinext dev server
- `npm run build` builds the Cloudflare Worker output
- `npm run start` previews the built Worker locally
- `npm run deploy` deploys the Cloudflare Worker

After the first deploy, set Worker secrets:

```bash
cf workers secrets update AUTH_SECRET --worker tirana-city-church-image-portal --type secret_text
cf workers secrets update AUTH_GOOGLE_ID --worker tirana-city-church-image-portal --type secret_text
cf workers secrets update AUTH_GOOGLE_SECRET --worker tirana-city-church-image-portal --type secret_text
```
