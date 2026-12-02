# The Examined Life · Prototype

A clickable prototype of **The Examined Life**, an app that helps you keep memories and imagine with them. It is part of the Personal Generative Knowledge System (PGKS) project at the Arthur C. Clarke Center for Human Imagination, UC San Diego.

It shows three features:

1. **Onboarding**: Wren the star fairy introduces the app (Keep → Connect → Imagine). The user then makes a profile, keeps a first core memory with details and connected memories, names a first constellation, and does a first imagining.
2. **Keeping memories (journal)**: choose a category (Career, Personal growth, Art, Moments), type or speak, then answer two reflection questions for that category. Memories become stars in **My sky**, and related stars link together automatically. Old notes can be imported.
3. **Imagining**: ask a "What if...?" question, then browse your stars through different *ways of looking* (Neighbors, Opposites, Feelings, Roots, How-tos) plus cards "from the wider world". Pin 1–3 stars, answer Wren's question first, and get a spark. Then **Keep**, **Change**, **Let it go** or **Let it rest** it.

## What is simulated

There is no real AI and no server, so this prototype:

- uses scripted questions from Wren
- finds related memories by keyword matching
- writes sparks from templates
- takes "wider world" cards from a small built-in library
- saves memories only in the visitor's browser (localStorage)

Voice input uses the browser's speech recognition, which works in Chrome and Edge.

**Demo tip:** open ⚙︎ Settings and choose **Load example memories** to fill the sky with eight sample memories. **Replay onboarding** and **Erase all data** are on the same screen.

## Files

| File | What it does |
|---|---|
| `index.html` | Page shell and phone frame |
| `style.css` | Starry Night theme (colors, layout, animation) |
| `app.js` | All screens and logic |

## Put it online with GitHub Pages

1. On GitHub, create a new repository (for example `examined-life`). Make it **Public**.
2. Click **Add file → Upload files**, drag in `index.html`, `style.css`, `app.js` and `README.md`, then click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source** to *Deploy from a branch*, choose **main** and **/ (root)**, then click **Save**.
4. Wait about a minute and refresh the page. The site link appears at the top, in the form `https://<your-username>.github.io/examined-life/`.

To preview it on your own computer, just double-click `index.html`.
