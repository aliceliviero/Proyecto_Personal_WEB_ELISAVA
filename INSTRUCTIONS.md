# Project instructions

## Run locally

Use Node.js 18 or later. From the project root run `npm start` and open http://127.0.0.1:8765/ . Stop the process with Ctrl+C.

## Edit the site

1. Edit HTML for page structure and `style.css` for the shared visual system.
2. Edit `scripts/script.js` for the globe, map and form, or `scripts/pages.js` for the exploration views. Secondary HTML pages live in `pages/`.
3. Keep sample cities, memories and emotion descriptions in `scripts/data.js`. Put gallery images in `assets/gallery/` and update their references.
4. Keep interface text and project documentation in English. Use the same names for features across pages.
5. Record significant changes in `LOG.md` and update `CONTEXT.md` when the structure changes.

## Services and privacy

Copy `.env.example` to `.env` for Spotify search. Never commit credentials or the private pin store. The Node server provides search and shared pin routes. GitHub Pages serves static content only.

## Publish

For each agreed website change, update the relevant files and add a dated entry in English to `LOG.md` describing the result. Update `CONTEXT.md` or `SOUL.md` when the structure or design intent changes. Commit and push the agreed changes to `main`. Confirm the GitHub update and check the published site after deployment. Configure GitHub Pages to serve the root of `main`. For shared pins and live search, deploy the Node application with persistent storage and private environment variables.
