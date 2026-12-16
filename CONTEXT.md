# Project context

## Overview

Echoes in the Cities is a personal web project for Elisava by Alice Liviero. It connects places, photographs, emotions and music through memory pins. The interface is in English.

The personal atlas is an individual archive of moments. Each pin brings together a visited place, a photo, a feeling, music and a short note. The collective atlas invites visitors to discover places, songs and emotions through the public pins shared by other people around the world.

## Structure

- `index.html` introduces the project, interactive globe, photo gallery and memory form.
- `map.html`, `project.html`, `emotions.html` and `emotion.html` provide exploration views.
- `search.html`, `favourites.html` and `profile.html` provide search, saved items and the personal atlas.
- `style.css` defines the dark visual system, pink accents, layouts and responsive states.
- `data.js` contains city, memory and emotion data.
- `script.js` handles the globe, maps, memory form and interactions. `pages.js` renders the other views.
- `cursor.js` handles the custom cursor. `shared-pins.js` loads available shared pins.
- `server.js` serves the site and API routes. `dev.js` restarts the server during development.
- `assets/gallery/` contains the photographs used in the interface.

## Data and services

MapLibre renders city maps using external map tiles from OpenFreeMap. Photon supplies place and city suggestions through the server. Spotify search requires private developer credentials. Spotify embeds use external links. Browser storage holds favourites and can hold private memories on the static site. The Node server stores public and private pins in a local file and associates private pins with a browser cookie.

## Deployment limits

GitHub Pages serves the static site from the repository root. It does not run Node endpoints. Sharing public pins across users and live API suggestions require hosting the full Node application. The published static version can show the included example memories and save private memories in the current browser. Private browser data can be lost when storage or cookies are cleared. External map and music services depend on network availability.
