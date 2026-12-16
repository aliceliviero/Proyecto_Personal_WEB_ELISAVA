# Change log

This file records significant project changes, from newest to oldest.

## When to add an entry

Add an entry when a change:

- changes the website's content or behaviour;
- adds, removes or reorganises files;
- fixes an error;
- changes the design, accessibility or compatibility;
- changes a technical decision or project requirement.

Small typography adjustments and automatic changes with no impact do not need separate entries. Group related small changes together.

## Recommended process

1. Before finishing a task, review the changes with `git diff` or by inspecting the files on GitHub.
2. Add a new entry at the top of the log, after these instructions and before older entries.
3. Use the date in ISO format, `YYYY-MM-DD`.
4. Briefly describe what changed and why. Include issues or pending tasks when relevant.
5. Include `LOG.md` in the same commit as the change it documents when practical.
6. Before committing, check that the entry matches the actual changes. Do not mark tasks as complete unless they have been verified.

## Entry format

```markdown
## YYYY-MM-DD — Short change title
- **Changes:** what was added, modified or fixed.
- **Reason:** the purpose of the change.
- **Verification:** how it was checked, if applicable.
- **Pending/issues:** only when relevant.
```

Omit fields that do not apply. Keep entries concise and focused on results.

---

## 2026-12-16 — Organise website files
- **Changes:** Grouped secondary HTML pages in `pages/` and JavaScript files in `scripts/`. Updated navigation, resource and API paths to support the new structure.
- **Reason:** Make the project easier to navigate while keeping the four main documents at the root.

## 2026-12-16 — Memory visibility and favourites
- **Changes:** Added Public and Private options to the memory form.
  - Private is the default and is linked to the browser that created the pin.
  - Added server storage for shared public pins and browser-specific private pins.
  - Adjusted memory cards to show full photos at their original proportions, using a blurred background for very tall or wide images.
  - Extended map movement beyond Barcelona and displayed the profile’s 15 Barcelona photos in chronological order.
  - Limited each favourites section to four items initially and added Discover more when more items are available.
  - Kept memory markers anchored to geographic coordinates as the map moves and refined the My pins city view.
- **Reason:** Give people control over memory visibility and make saved content easier to browse.
- **Pending/issues:** Shared pins require the Node server. Private pins are tied to the browser.

## 2026-12-15 — City maps, memories and browsing
- **Changes:** Added the All cities / My pins switch to the landing page.
  - Replaced the map tile service with OpenFreeMap and MapLibre so street maps load and support panning and zooming.
  - Added 15 personal memory pins in Barcelona with photos, dates, music and Spotify playback controls.
  - Corrected image files and adjusted the photo layout to show whole images.
  - Raised the globe zoom limit to 2.4 times its initial size while keeping the circular boundary.
  - Added ordering and expandable lists to the profile, a horizontal photo gallery and a fix for hidden profile sections.
  - Added colour cues to emotion choices and separate symbols for songs and albums in the memory form.
  - Marked the active navigation section with a pink underline.
  - Added personal and global views to emotion pages, with expandable city lists and labels for demonstration counts.
- **Reason:** Make city exploration, personal memories and emotion browsing easier to navigate.
- **Verification:** Map navigation and zoom were checked with the Barcelona map.

## 2026-12-11 — Live place and city suggestions
- **Changes:** Added place and city suggestions through Photon and OpenStreetMap, with place results guided by the selected city.
  - Kept manual entry available when a city or place is not found.
  - Limited globe zoom out to the initial circular view.
  - Made the landing page fixed while allowing the project and profile pages to scroll independently.
  - Included the geography section in the project page and updated the personal profile with Alice Liviero, age 22, based in Torino.
- **Reason:** Help people locate places and cities while keeping manual entry available.

## 2026-12-02 — Memory form, favourites and pointer
- **Changes:** Updated the navigation links and moved the scroll instruction below the landing title and description.
  - Added two-finger movement and zoom to the globe, with content clipped to the circular edge.
  - Added song and album choices, artist and place fields, and photo selection from camera, gallery or files.
  - Added a heart control for saving pins to favourites and ordering saved items by date.
  - Updated memory cards with artwork, album information when available, and an Open Spotify link.
  - Prepared server routes for Spotify search using private environment credentials and added a local development server.
  - Added a custom pointer with a changing glow across pages and removed the persistent text cursor when opening the form.
- **Reason:** Make it easier to contribute, save and revisit memories.

## 2026-11-30 — Separate exploration pages
- **Changes:** Added pulsing city points and dedicated pages for the map, emotions and project.
  - Added search, favourites and profile pages.
  - Connected example music search results to Spotify and city maps, including an emotional search alias.
  - Stored favourites and saved pins in the browser and labelled example profile data.
- **Reason:** Give each exploration feature a dedicated page.

## 2026-11-25 — Globe controls and memory entry
- **Changes:** Centred and resized the globe beside the title, with Europe visible on opening.
  - Refined cursor rotation to stop on city hover and before selecting a city.
  - Added the plus button and a form for a city, place, emotion, song, artist, note and photo.
  - Added two-finger horizontal and vertical rotation and updated the landing instructions.
  - Made the EC logo return to the globe and kept the header controls visible on the map.
- **Reason:** Make the globe easier to navigate and introduce memory contributions.

## 2026-11-24 — Landing, geography and gallery
- **Changes:** Built the interactive globe with 48 selected cities and capitals, including Barcelona, Torino, Sassuolo, Venezia and Paris.
  - Added a Barcelona map with ten emotion pins and cards containing a photo, music, mood and note.
  - Other cities initially used schematic maps.
  - Created a scroll section with a pink glow and animated city traces, followed by a horizontal gallery of ten personal photographs.
  - Refined the landing copy around places, music and feelings, set Europe as the opening globe view and adjusted the glow transition into the dark gallery.
- **Reason:** Connect the visual identity with the project’s geographic and personal narrative.

## 2026-11-17 — Project definition, Dark Mode identity, and documentation update
- **Changes:** Updated `index.html` with the project title (*Echoes in the City: a spatial and emotional cartography of music*), description, and research question in English; updated `style.css` with Helvetica typography and the Dark Mode palette (`#0F1115`, `#F3F4F6`, `#BD2DAA`, `#F57CE5`, `#B9FAF8`); updated `memoria.md`, `context.md`, and `LOG.md`.
- **Reason:** Replace initial template placeholders with the definitive concept, visual identity, and English documentation.
- **Verification:** Reviewed HTML/CSS files and verified Markdown formatting in GitHub preview.
- **Pending/issues:** Finalize secondary typeface pairing, design the logotype, and implement the interactive map exploration and user contribution flow.

## 2026-11-02 — Initial review and documentation
- **Changes:** Reviewed `README.md`, `index.html`, `style.css` and `script.js`; added `memoria.md`, `context.md` and this log.
- **Reason:** Document the initial structure and establish a basis for maintenance.
- **Verification:** Read the four original files and identified a basic HTML page with CSS and JavaScript.
- **Pending/issues:** Define the final project content and improve the design.
