# Flashy

A local-first flashcard and study workspace. Open `index.html` in a browser; no install or backend is required.

## What is included

- **Study:** flip cards and rate them Again, Hard, Good, or Easy. Ratings adjust interval and ease, then schedule the next review.
- **Typed answers:** after revealing a card, write your answer and choose **Check meaning**. A lazy-loaded, quantized MiniLM embedding model compares semantic meaning locally and returns Correct, Partially correct, or Incorrect. The first check downloads the small model; typed answers are not sent to a server.
- **Notes:** create, tag, filter, and edit notes. New notes use a gray, non-editable **Untitled note** placeholder until the first title character is entered. All changes autosave, and the new-note button lives in the Notes page.
- **Export wiki:** choose JSON, Markdown, or ZIP. JSON and ZIP preserve folder structure; ZIP contains folder-aware Markdown notes, cards, mindmaps, and sketches.
- **Global search:** search notes, cards, tags, and mindmap nodes. Use `Ctrl/Cmd + K`.
- **Mindmaps:** select and rename nodes, drag branches, add new ideas, and zoom the canvas.
- **Handwriting:** draw with ink, blue, or orange pens; undo, clear, and autosave sketches.
- **Themes:** Paper, Light, and Dark, with responsive navigation and reduced-motion support.

## Keyboard shortcuts

- `Space` — reveal or hide the current answer
- `1` — Again
- `2` — Hard
- `3` — Good
- `4` — Easy
- `Ctrl/Cmd + K` — global search
- `Ctrl/Cmd + Enter` — check a typed answer
- `Esc` — close search, export, or navigation

Workspace data is stored in `localStorage` on the current device. `styles.css` and `app.js` are the editable source files; `index.html` also contains inlined styles so the lightweight preview renders correctly.

## Repository and hosting

- Repository: https://github.com/Eli-Studios/Flashy_02
- GitHub Pages: https://eli-studios.github.io/Flashy_02/
