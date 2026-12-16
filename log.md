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
5. Include `log.md` in the same commit as the change it documents when practical.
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

## 2026-12-16 — Translate the change log
- **Changes:** translated the log instructions and the initial review entry into English.
- **Reason:** keep the project documentation consistent and readable.

## 2026-11-17 – Project definition, Dark Mode identity, and documentation update
- **Changes:** updated `index.html` with the project title (*Echoes in the City: a spatial and emotional cartography of music*), description, and research question in English; updated `style.css` with Helvetica typography and the Dark Mode palette (`#0F1115`, `#F3F4F6`, `#BD2DAA`, `#F57CE5`, `#B9FAF8`); updated `memoria.md`, `context.md`, and `log.md`.
- **Reason:** replace initial template placeholders with the definitive concept, visual identity, and English documentation.
- **Verification:** reviewed HTML/CSS files and verified Markdown formatting in GitHub preview.
- **Pending/issues:** finalize secondary typeface pairing, design the logotype, and implement the interactive map exploration and user contribution flow.

## 2026-11-02 – Initial review and documentation
- **Changes:** reviewed `README.md`, `index.html`, `style.css` and `script.js`; added `memoria.md`, `context.md` and this log.
- **Reason:** document the initial structure and establish a basis for maintenance.
- **Verification:** read the four original files and identified a basic HTML page with CSS and JavaScript.
- **Pending/issues:** define the final project content and improve the design.
