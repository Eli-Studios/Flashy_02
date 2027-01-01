# Flashy

A local-first flashcard and study workspace. Open `index.html` in a browser; no install or backend is required.

## What is included

- **Workspaces:** select, create, and rename real workspaces. Each workspace has its own cards, notes, maps, exams, and canvases.
- **Study:** flip cards and rate them Again, Hard, Good, or Easy. Ratings adjust interval and ease, then schedule the next review.
- **Exam scheduler:** add an exam date; review intervals are capped before the exam so the deck is ready in time.
- **Notes:** create, tag, filter, edit, and autosave notes. New notes show a gray, non-editable “Untitled note” placeholder that disappears on the first typed character.
- **Global search:** search notes, cards, tags, maps, canvases, and exams across workspaces. Use `Ctrl/Cmd + K`.
- **Mindmaps:** select and rename nodes, drag branches, add new ideas, and zoom the canvas.
- **Canvases:** create multiple persistent drawing items, switch between them, add tags, undo strokes, and clear drawings. Changes save automatically.
- **Typed answers:** a lazy-loaded quantized MiniLM semantic model runs locally through WASM. The first check downloads the model; answers are not sent to a server.
- **Themes:** Paper, Light, and Dark. Paper mode uses a softer warm palette and stacked index-card flashcards.
- **Export:** JSON, Markdown, and ZIP formats preserve the folder structure and include notes, cards, maps, canvases, and exams.

## Keyboard shortcuts

- `Space` — reveal or hide the current answer
- `1` — Again
- `2` — Hard
- `3` — Good
- `4` — Easy
- `Ctrl/Cmd + K` — global search
- `Esc` — close search, dialogs, or navigation

Workspace data is stored in `localStorage` on the current device. `styles.css` and `app.js` are the editable source files; `index.html` loads the external stylesheet.
