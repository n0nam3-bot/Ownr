# Ownr Hosting and Deployment

## Hosting decision

Host the Ownr application on **Vercel**. Ownr is a full-stack Next.js App Router application. It uses server-rendered search pages, Next.js route handlers, server-side public-data requests, and request-time data access. GitHub Pages is static hosting and is not the hosting target for this implementation.

## Separation of responsibilities

- `.github/workflows/import-zip.yml`: validates uploaded ZIP archives, safely extracts project files, runs `git diff --check`, commits the extracted changes to `main`, and removes the archive. It does not build or host the application.
- Vercel Git integration: watches the connected GitHub repository. Once the Ownr repository is connected and `main` is selected as the production branch, the successful importer commit to `main` triggers a Vercel production build/deployment. Pull requests and non-production branches can create Preview deployments when enabled.
- NYC Open Data: supplies live read-only public records at request time. Basic visitor search does not require a paid data key; `NYC_OPEN_DATA_APP_TOKEN` is optional and must remain a server-side environment variable.

## Production domain

The owner selected `https://own-r.vercel.app` as Ownr's permanent production address because `ownr.vercel.app` was already taken. The owner reports that the site is live at this domain. Confirm in Vercel that the domain is assigned to the project's Production deployment and that `main` remains the production branch.

## Required one-time owner setup

1. The owner has created a Vercel project connected to `https://github.com/n0nam3-bot/Ownr`; verify the repository connection remains active.
2. Set Framework Preset to Next.js (normally detected automatically), root directory to `./`, and production branch to `main`.
3. Add server-only environment variables only when needed. `NYC_OPEN_DATA_APP_TOKEN` is optional. `DATABASE_URL` is not required for the current live read-only search; no Neon migration is part of the current runtime search path.
4. Deploy once from Vercel and verify the production deployment and `/api/health`.
5. Confirm that a later successful ZIP import to `main` creates a new Vercel production deployment at `https://own-r.vercel.app`.

## Verification requirements

Do not claim Ownr is live because GitHub Actions imported a ZIP. Verify separately:

- ZIP import workflow succeeded and committed source files to `main`.
- Vercel deployment for that commit succeeded.
- Production home/search pages load.
- `/api/health` reports the expected release and `freePublicSearch: true`.
- Representative NYC address searches reach HPD and DOB sources and show per-source retrieval status.
- No server secrets appear in client bundles or browser-visible responses.

No `pages.yml` workflow is required. Do not add a GitHub Pages export or a second deployment workflow unless the owner explicitly changes the hosting decision. The GitHub Actions ZIP importer remains a separate workflow and must not be modified in ordinary update packages.


## Address suggestions

The server-side `/api/address-suggestions` route queries the public Photon geocoder using OpenStreetMap data. Requests are debounced in the browser, stale requests are aborted, and route/fetch caching is enabled. The UI displays OpenStreetMap attribution and supports manual address entry when the provider is unavailable. Photon demo service has no availability guarantee and is intended for occasional use; review usage and consider a dedicated or self-hosted Photon deployment before high-volume traffic. Address autocomplete covers NYC, Yonkers, and New Jersey, but housing-condition data connectors remain NYC-only until separate jurisdiction integrations are verified.
