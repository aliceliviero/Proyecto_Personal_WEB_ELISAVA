# Echoes in the Cities

An interactive atlas connecting places, music and emotions. Explore the globe, open a city map, discover memories and add your own photo, song or album, feeling and note.

## Open the project

The published static site is at https://aliceliviero.github.io/Proyecto_Personal_WEB_ELISAVA/ .

For the full local experience, install Node.js 18 or later, open a terminal in the project folder and run:

```sh
npm start
```

Open http://127.0.0.1:8765/ . The development process reloads the browser when project files change.

## What works

- Explore the globe and open city maps with memory pins.
- Search places, music and emotions, browse the project and emotion pages, and save favourite cities and pins in the browser.
- Add a memory with a photo and choose private or public visibility when the Node server is running.
- Search for places and cities through Photon. Spotify suggestions require server credentials. Manual music entry remains available without them.

GitHub Pages serves static files. On Pages, new private memories and favourites are stored in the current browser. Shared public pins and live search endpoints require a running Node server. The published site needs internet access for map tiles and external music embeds.

## Spotify configuration

Copy `.env.example` to `.env` and enter your Spotify developer app's `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`. Restart the server. Keep `.env` private. Spotify access depends on the app's current permissions.

## Deployment

The repository root is the static entry point. To support shared pins online, host `server.js` on a Node service with a persistent, private volume for `.pin-store.json`, set `HOST=0.0.0.0` and use the service's `PORT`. Serve the site from that same origin so the API and cookies work. Configure Spotify credentials as private environment variables. The file store is intended for a small prototype and needs a production database and authentication for broader use.

## Project documentation

- `CONTEXT.md` describes the current structure and limitations.
- `SOUL.md` records the design intent and voice.
- `INSTRUCTIONS.md` explains how to work on the project.
- `LOG.md` records significant changes.

Secondary pages live in `pages/`, JavaScript files in `scripts/`, and photographs in `assets/gallery/`. The homepage and shared stylesheet remain at the root.
The repository root is the current version of the site.
