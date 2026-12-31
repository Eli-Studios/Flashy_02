/* Flashy — a small, local-first study workspace. No account or backend required. */
(() => {
  const STORAGE_KEY = "flashy-workspace-v1";
  const LEGACY_STORAGE_KEY = "sundial-workspace-v1";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const defaultCards = [
    {
      id: "cm-1",
      question: "What are the main functions of the cell membrane?",
      answer: "The membrane controls transport, separates the cell from its environment, and enables communication between cells.",
      interval: 1,
      ease: 2.5,
      due: true,
      tags: ["membranes"]
    },
    {
      id: "cm-2",
      question: "How does active transport differ from passive transport?",
      answer: "Active transport uses energy to move substances against their gradient; passive transport relies on diffusion or osmosis.",
      interval: 1,
      ease: 2.5,
      due: true,
      tags: ["transport"]
    },
    {
      id: "cm-3",
      question: "What is the role of phospholipids in the membrane?",
      answer: "Phospholipids form a flexible bilayer. Their hydrophilic heads face the aqueous environment while their tails form a protective interior.",
      interval: 2,
      ease: 2.5,
      due: true,
      tags: ["membranes", "chemistry"]
    },
    {
      id: "cm-4",
      question: "Why is the membrane described as semi-permeable?",
      answer: "It allows certain substances to pass while restricting others. Small, nonpolar molecules can cross more easily than large or charged particles.",
      interval: 2,
      ease: 2.5,
      due: true,
      tags: ["transport"]
    },
    {
      id: "cm-5",
      question: "What happens when a cell is placed in a hypotonic solution?",
      answer: "Water enters the cell by osmosis. Without a cell wall or other protection, the cell may swell and eventually burst.",
      interval: 3,
      ease: 2.5,
      due: false,
      tags: ["transport"]
    },
    {
      id: "cm-6",
      question: "How do membrane proteins contribute to cell communication?",
      answer: "Receptor proteins bind specific signals and trigger changes inside the cell, allowing cells to respond to their environment.",
      interval: 4,
      ease: 2.5,
      due: false,
      tags: ["communication"]
    }
  ];

  const defaultNotes = [
    {
      id: "n1",
      title: "Cell membrane structure",
      body: "The cell membrane is a flexible bilayer, not a solid wall. It separates the cell from its environment while allowing controlled exchange.\n\nKey ideas:\n• phospholipid arrangement\n• selective transport\n• communication with receptor proteins",
      tags: ["biology", "unit-3"]
    },
    {
      id: "n2",
      title: "Phospholipid bilayer",
      body: "Phospholipids have a hydrophilic head and two hydrophobic tails. In water, they arrange into a bilayer with heads facing the aqueous environments and tails tucked inside.\n\nThis arrangement creates a barrier to many charged or large molecules.",
      tags: ["biology", "chemistry"]
    },
    {
      id: "n3",
      title: "Active vs passive transport",
      body: "Passive transport moves substances down their concentration gradient without adding energy. Active transport uses cellular energy to move substances against a gradient.",
      tags: ["biology", "transport"]
    },
    {
      id: "n4",
      title: "Cell communication",
      body: "Cells respond to signals through receptor proteins. A signal can change a cell’s behavior without the signal molecule entering the cell.",
      tags: ["biology", "communication"]
    }
  ];

  const defaultMindmap = {
    selectedId: "root",
    zoom: 1,
    nodes: [
      { id: "root", label: "Cell membrane", x: 450, y: 285, parent: null },
      { id: "m1", label: "Phospholipid bilayer", x: 690, y: 125, parent: "root" },
      { id: "m2", label: "Selective transport", x: 690, y: 285, parent: "root" },
      { id: "m3", label: "Cell communication", x: 690, y: 445, parent: "root" },
      { id: "m4", label: "Active transport", x: 205, y: 125, parent: "m2" },
      { id: "m5", label: "Passive transport", x: 205, y: 285, parent: "m2" }
    ]
  };

  function freshState() {
    return {
      folders: [
        { id: "biology", name: "Biology" },
        { id: "philosophy", name: "Philosophy" },
        { id: "computer-science", name: "Computer science" }
      ],
      cards: defaultCards.map(card => ({ ...card, folder: "biology" })),
      notes: defaultNotes.map(note => ({ ...note, folder: "biology" })),
      mindmap: { ...defaultMindmap, folder: "biology", title: "Cell membrane map", nodes: defaultMindmap.nodes.map(node => ({ ...node })) },
      handwriting: { strokes: [], savedImage: null, title: "Membrane sketch", folder: "biology" },
      currentView: "study",
      currentCardId: "cm-1",
      currentNoteId: "n1",
      ratedToday: 0,
      theme: "paper",
      project: "Biology"
    };
  }

  let state = freshState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY) || "null");
    if (saved) {
      state = {
        ...state,
        ...saved,
        folders: Array.isArray(saved.folders) ? saved.folders : state.folders,
        cards: Array.isArray(saved.cards) ? saved.cards.map(card => ({ ...card, folder: card.folder || "biology" })) : state.cards,
        notes: Array.isArray(saved.notes) ? saved.notes.map(note => ({ ...note, folder: note.folder || "biology" })) : state.notes,
        mindmap: saved.mindmap || state.mindmap,
        handwriting: saved.handwriting || state.handwriting
      };
    }
  } catch (error) {
    // A malformed local snapshot should never prevent the workspace from opening.
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) { /* private mode can disable storage */ }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;"
    })[character]);
  }

  let toastTimer;
  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove("show"), 2800);
  }

  // ---- Navigation and themes -------------------------------------------------
  const viewNames = {
    study: ["Biology", "Cell membranes"],
    notes: ["Biology", "Notes & connections"],
    mindmap: ["Biology", "Cell membrane map"],
    handwriting: ["Biology", "Handwriting"]
  };

  function switchView(view) {
    if (!viewNames[view]) return;
    state.currentView = view;
    $$(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === view));
    $$(".view").forEach(section => section.classList.toggle("active", section.dataset.view === view));
    const parts = viewNames[view];
    $("#breadcrumb").innerHTML = `<span>${escapeHtml(parts[0])}</span><span class="breadcrumb-slash">/</span><span>${escapeHtml(parts[1])}</span>`;
    closeSidebar();
    persist();
  }

  function openSidebar() {
    $("#sidebar").classList.add("open");
    $("#sidebar-scrim").classList.add("open");
  }
  function closeSidebar() {
    $("#sidebar").classList.remove("open");
    $("#sidebar-scrim").classList.remove("open");
  }

  function setTheme(theme) {
    if (!["paper", "light", "dark"].includes(theme)) return;
    state.theme = theme;
    document.documentElement.dataset.theme = theme;
    $$(".theme-switch button").forEach(button => button.classList.toggle("active", button.dataset.theme === theme));
    const meta = document.querySelector("meta[name='theme-color']");
    if (meta) meta.setAttribute("content", theme === "dark" ? "#151816" : theme === "light" ? "#f7f7f5" : "#f3f0e9");
    persist();
  }

  $$(".nav-item").forEach(button => button.addEventListener("click", () => switchView(button.dataset.view)));
  $$("[data-open-view]").forEach(button => button.addEventListener("click", () => switchView(button.dataset.openView)));
  $$(".theme-switch button").forEach(button => button.addEventListener("click", () => setTheme(button.dataset.theme)));
  $("#mobile-menu").addEventListener("click", openSidebar);
  $("#sidebar-close").addEventListener("click", closeSidebar);
  $("#sidebar-scrim").addEventListener("click", closeSidebar);
  $(".brand").addEventListener("click", event => { event.preventDefault(); switchView("study"); });

  $$(".project-item").forEach(button => button.addEventListener("click", () => {
    $$(".project-item").forEach(item => item.classList.toggle("active", item === button));
    state.project = button.dataset.project;
    persist();
    toast(`${state.project} workspace selected`);
  }));
  $("#add-project").addEventListener("click", () => {
    toast("A new workspace is ready for your next subject");
  });
  $(".profile-button").addEventListener("click", () => toast("Your workspace is stored locally on this device"));
  $(".card-more").addEventListener("click", () => toast("Card actions: edit, tags, and schedule live with this deck"));

  // ---- Flashcards and the learning schedule ---------------------------------
  function currentCard() {
    return state.cards.find(card => card.id === state.currentCardId) || state.cards[0];
  }

  function dueCards() {
    return state.cards.filter(card => card.due);
  }

  function renderCard() {
    const card = currentCard();
    if (!card) return;
    state.currentCardId = card.id;
    $("#card-index").textContent = `CARD ${String(state.cards.indexOf(card) + 1).padStart(2, "0")}`;
    $("#card-question").textContent = card.question;
    $("#card-answer-text").textContent = card.answer;
    $("#card-answer").hidden = true;
    $("#typed-answer-panel").hidden = true;
    $("#typed-answer").value = "";
    $("#ai-result").hidden = true;
    $("#ai-status").textContent = "Runs locally · model loads on first check";
    $("#reveal-text").textContent = "Show answer";
    $("#card-label").textContent = "Question";
    const tag = card.tags?.[0] || "study";
    $(".card-tag").textContent = `#${tag}`;
    const due = dueCards().length;
    $("#due-badge").textContent = due;
    $("#due-pill-text").textContent = `${due} card${due === 1 ? "" : "s"} due`;
    $("#deck-count").textContent = `${state.cards.length} cards in this deck`;
    $("#rhythm-number").textContent = due;
    const rated = Math.min(state.ratedToday, 4);
    const progress = Math.max(8, rated * 25);
    $("#session-progress").style.width = `${progress}%`;
    $("#rhythm-progress").style.width = `${progress}%`;
    $("#session-count").textContent = `${Math.min(rated + 1, 4)} of 4`;
    $("#rhythm-copy").textContent = due === 0
      ? "The deck is resting. Come back tomorrow for a fresh review."
      : "A short session now keeps the whole deck in motion.";
  }

  function toggleAnswer() {
    if (state.currentView !== "study") return;
    const answer = $("#card-answer");
    answer.hidden = !answer.hidden;
    $("#typed-answer-panel").hidden = answer.hidden;
    $("#reveal-text").textContent = answer.hidden ? "Show answer" : "Hide answer";
    $("#card-label").textContent = answer.hidden ? "Question" : "Answer revealed";
  }

  $("#reveal-button").addEventListener("click", toggleAnswer);
  $("#flashcard").addEventListener("click", event => {
    if (event.target.closest("button")) return;
    toggleAnswer();
  });

  function rateCard(rating) {
    const card = currentCard();
    if (!card) return;
    const oldInterval = card.interval || 1;
    const oldEase = card.ease || 2.5;
    if (rating === "again") {
      card.interval = 1;
      card.ease = Math.max(1.3, oldEase - 0.2);
      card.due = true;
      card.nextReview = "today";
    } else if (rating === "hard") {
      card.interval = Math.max(1, oldInterval * 1.15);
      card.ease = Math.max(1.3, oldEase - 0.15);
      card.due = false;
      card.nextReview = `${Math.max(1, Math.round(card.interval))} days`;
    } else if (rating === "good") {
      card.interval = Math.max(2, oldInterval * oldEase);
      card.due = false;
      card.nextReview = `${Math.round(card.interval)} days`;
    } else if (rating === "easy") {
      card.interval = Math.max(3, oldInterval * oldEase * 1.25);
      card.ease = oldEase + 0.2;
      card.due = false;
      card.nextReview = `${Math.round(card.interval)} days`;
    }
    card.lastRating = rating;
    state.ratedToday += 1;
    const next = state.cards.find(item => item.due && item.id !== card.id) || state.cards.find(item => item.id !== card.id);
    if (next) state.currentCardId = next.id;
    persist();
    renderCard();
    toast(`${rating === "again" ? "Review again today" : `Next review in ${card.nextReview}`}`);
  }

  $$(".rating-buttons button").forEach(button => button.addEventListener("click", () => rateCard(button.dataset.rating)));

  // ---- Typed answers and a tiny local semantic model ------------------------
  let semanticExtractor = null;
  let semanticModelPromise = null;

  function setAiStatus(message) {
    $("#ai-status").textContent = message;
  }

  async function loadSemanticModel() {
    if (semanticExtractor) return semanticExtractor;
    if (semanticModelPromise) return semanticModelPromise;
    semanticModelPromise = (async () => {
      setAiStatus("Loading the tiny semantic model…");
      const { pipeline } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3");
      const extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
        dtype: "q8",
        device: "wasm",
        progress_callback: progress => {
          if (progress.status === "progress" && progress.progress != null) {
            setAiStatus(`Downloading model · ${Math.round(progress.progress)}%`);
          } else if (progress.status === "ready") {
            setAiStatus("Semantic model ready · runs on this device");
          }
        }
      });
      semanticExtractor = extractor;
      setAiStatus("Semantic model ready · runs on this device");
      return extractor;
    })().catch(error => {
      semanticModelPromise = null;
      console.error("Semantic model error", error);
      setAiStatus("Model unavailable · check your connection and try again");
      throw error;
    });
    return semanticModelPromise;
  }

  function cosineSimilarity(a, b) {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let index = 0; index < a.length; index += 1) {
      dot += a[index] * b[index];
      normA += a[index] * a[index];
      normB += b[index] * b[index];
    }
    return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
  }

  async function checkTypedAnswer() {
    const typed = $("#typed-answer").value.trim();
    const card = currentCard();
    if (!typed) {
      setAiStatus("Type an answer first");
      return;
    }
    if (!card?.answer) {
      setAiStatus("This card has no reference answer");
      return;
    }
    const button = $("#check-typed-answer");
    button.disabled = true;
    $("#ai-result").hidden = true;
    setAiStatus("Comparing meaning…");
    try {
      const extractor = await loadSemanticModel();
      const output = await extractor([typed, card.answer], { pooling: "mean", normalize: true });
      const vectors = output.tolist();
      const similarity = cosineSimilarity(vectors[0], vectors[1]);
      const verdict = similarity >= 0.65 ? "Correct" : similarity >= 0.55 ? "Partially correct" : "Incorrect";
      $("#ai-result-label").textContent = verdict;
      $("#ai-similarity").textContent = `${Math.round(similarity * 100)}% semantic match`;
      $("#ai-result-copy").textContent = verdict === "Correct"
        ? "Your typed answer captures the reference answer’s meaning."
        : verdict === "Partially correct"
          ? "It is close, but some key ideas are missing or different."
          : "It does not yet match the reference answer’s meaning.";
      $("#ai-result").hidden = false;
      setAiStatus("Checked locally · no answer was sent to a server");
    } catch (error) {
      setAiStatus("Semantic check unavailable · use the rating buttons");
    } finally {
      button.disabled = false;
    }
  }

  $("#check-typed-answer").addEventListener("click", checkTypedAnswer);
  $("#typed-answer").addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      checkTypedAnswer();
    }
  });

  // ---- Notes -----------------------------------------------------------------
  let activeTag = "all";

  function renderNotes() {
    $("#notes-count").textContent = `${state.notes.length} notes`;
    const list = $("#note-list");
    const filtered = state.notes.filter(note => activeTag === "all" || (note.tags || []).includes(activeTag));
    list.innerHTML = filtered.length ? filtered.map(note => `
      <button class="note-list-item ${note.id === state.currentNoteId ? "active" : ""}" data-note-id="${escapeHtml(note.id)}">
        <strong class="note-list-title ${note.title ? "" : "is-placeholder"}">${escapeHtml(note.title || "Untitled note")}</strong>
        <p>${escapeHtml((note.body || "").split("\n")[0])}</p>
        <div class="note-list-tags">${(note.tags || []).map(tag => `#${escapeHtml(tag)}`).join(" · ")}</div>
      </button>
    `).join("") : `<div class="search-empty">No notes with this tag yet.</div>`;
    $$("[data-note-id]", list).forEach(button => button.addEventListener("click", () => selectNote(button.dataset.noteId)));
  }

  function selectNote(id) {
    const note = state.notes.find(item => item.id === id);
    if (!note) return;
    state.currentNoteId = id;
    $("#note-title").value = note.title || "";
    $("#note-title").placeholder = note.title ? "" : "Untitled note";
    $("#note-body").value = note.body || "";
    $("#note-tags").value = (note.tags || []).join(", ");
    $("#editor-status").textContent = "Editing note";
    $("#save-state").textContent = "Changes save automatically";
    renderNotes();
    $("#notes-count").textContent = `${state.notes.length} notes`;
    persist();
  }

  function addNote() {
    const id = `note-${Date.now()}`;
    const folder = state.project === "Philosophy" ? "philosophy" : state.project === "Computer science" ? "computer-science" : "biology";
    state.notes.unshift({ id, title: "", body: "", tags: ["biology"], folder });
    state.currentNoteId = id;
    activeTag = "all";
    $$("#tag-filter button").forEach(button => button.classList.toggle("active", button.dataset.tag === "all"));
    switchView("notes");
    selectNote(id);
    renderNotes();
    toast("A fresh note is ready");
  }

  function autoSaveNote() {
    const note = state.notes.find(item => item.id === state.currentNoteId);
    if (!note) return;
    note.title = $("#note-title").value.trim();
    note.body = $("#note-body").value;
    note.tags = $("#note-tags").value.split(",").map(tag => tag.trim().replace(/^#/, "")).filter(Boolean);
    $("#note-title").placeholder = note.title ? "" : "Untitled note";
    persist();
    renderNotes();
    $("#save-state").textContent = "Saved automatically";
  }

  ["#note-title", "#note-body", "#note-tags"].forEach(selector => {
    $(selector).addEventListener("input", autoSaveNote);
  });

  $$("#tag-filter button").forEach(button => button.addEventListener("click", () => {
    activeTag = button.dataset.tag;
    $$("#tag-filter button").forEach(item => item.classList.toggle("active", item === button));
    renderNotes();
  }));
  $("#add-note").addEventListener("click", addNote);
  $("#new-note-button").addEventListener("click", addNote);
  $("#related-note-button").addEventListener("click", () => {
    switchView("notes");
    selectNote("n2");
  });

  // ---- Mindmap editor --------------------------------------------------------
  const svg = $("#mindmap-svg");
  const SVG_NS = "http://www.w3.org/2000/svg";
  let mapDrag = null;

  function svgElement(tag, attributes = {}) {
    const element = document.createElementNS(SVG_NS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  }

  function selectedMapNode() {
    return state.mindmap.nodes.find(node => node.id === state.mindmap.selectedId) || state.mindmap.nodes[0];
  }

  function renderMindmap() {
    svg.innerHTML = "";
    const nodes = state.mindmap.nodes;
    nodes.filter(node => node.parent).forEach(node => {
      const parent = nodes.find(item => item.id === node.parent);
      if (!parent) return;
      svg.appendChild(svgElement("line", {
        class: "map-edge",
        x1: parent.x, y1: parent.y, x2: node.x, y2: node.y
      }));
    });
    nodes.forEach(node => {
      const group = svgElement("g", {
        class: `map-node${node.id === "root" ? " root" : ""}${node.id === state.mindmap.selectedId ? " selected" : ""}`,
        transform: `translate(${node.x} ${node.y})`,
        "data-node-id": node.id
      });
      group.appendChild(svgElement("rect", { x: -78, y: -22, width: 156, height: 44, rx: 7 }));
      const text = svgElement("text", { x: -62, y: 5 });
      text.textContent = node.label;
      group.appendChild(text);
      group.addEventListener("pointerdown", event => {
        event.preventDefault();
        selectMapNode(node.id);
        mapDrag = { id: node.id, startPoint: mapPoint(event), originalX: node.x, originalY: node.y };
        svg.setPointerCapture?.(event.pointerId);
      });
      svg.appendChild(group);
    });
    updateMapZoom();
    const selected = selectedMapNode();
    $("#selected-node-label").textContent = selected.label;
    $("#node-label").value = selected.label;
  }

  function selectMapNode(id) {
    state.mindmap.selectedId = id;
    const node = selectedMapNode();
    $("#selected-node-label").textContent = node.label;
    $("#node-label").value = node.label;
    $$(".map-node", svg).forEach(group => group.classList.toggle("selected", group.dataset.nodeId === id));
    persist();
  }

  function updateMapZoom() {
    const zoom = state.mindmap.zoom || 1;
    svg.setAttribute("viewBox", `0 0 ${900 / zoom} ${570 / zoom}`);
  }

  function mapPoint(event) {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }

  svg.addEventListener("pointermove", event => {
    if (!mapDrag) return;
    const point = mapPoint(event);
    const dx = point.x - mapDrag.startPoint.x;
    const dy = point.y - mapDrag.startPoint.y;
    const node = state.mindmap.nodes.find(item => item.id === mapDrag.id);
    if (!node) return;
    node.x = Math.max(90, Math.min(810, mapDrag.originalX + dx));
    node.y = Math.max(45, Math.min(525, mapDrag.originalY + dy));
    renderMindmap();
  });
  svg.addEventListener("pointerup", () => {
    if (mapDrag) {
      mapDrag = null;
      persist();
      renderMindmap();
    }
  });
  svg.addEventListener("pointercancel", () => { mapDrag = null; });

  $("#node-label").addEventListener("input", event => {
    const node = selectedMapNode();
    node.label = event.target.value;
    $("#selected-node-label").textContent = node.label;
    renderMindmap();
    persist();
  });
  $("#add-map-node").addEventListener("click", () => {
    const parent = selectedMapNode();
    const id = `map-${Date.now()}`;
    state.mindmap.nodes.push({
      id,
      label: "New idea",
      x: Math.min(700, parent.x + 130),
      y: Math.min(480, parent.y + 90),
      parent: parent.id
    });
    state.mindmap.selectedId = id;
    persist();
    renderMindmap();
    toast("Branch added — give it a name");
  });
  $("#map-zoom-in").addEventListener("click", () => {
    state.mindmap.zoom = Math.min(1.5, (state.mindmap.zoom || 1) + 0.15);
    updateMapZoom(); persist();
  });
  $("#map-zoom-out").addEventListener("click", () => {
    state.mindmap.zoom = Math.max(0.7, (state.mindmap.zoom || 1) - 0.15);
    updateMapZoom(); persist();
  });
  $("#map-reset").addEventListener("click", () => {
    state.mindmap.zoom = 1;
    updateMapZoom(); persist(); toast("Map view reset");
  });

  // ---- Handwriting -----------------------------------------------------------
  const canvas = $("#handwriting-canvas");
  const context = canvas.getContext("2d");
  const penColors = { ink: "#30352f", blue: "#4e82a5", orange: "#d77748" };
  let activePen = "ink";
  let currentStroke = null;

  function drawStroke(stroke) {
    if (!stroke.points.length) return;
    context.strokeStyle = stroke.color;
    context.lineWidth = stroke.size;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(stroke.points[0].x, stroke.points[0].y);
    stroke.points.slice(1).forEach(point => context.lineTo(point.x, point.y));
    context.stroke();
  }

  function redrawHandwriting() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    state.handwriting.strokes.forEach(drawStroke);
    $("#canvas-placeholder").hidden = state.handwriting.strokes.length > 0;
  }

  function snapshotHandwriting() {
    state.handwriting.savedImage = canvas.toDataURL("image/png");
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height
    };
  }

  canvas.addEventListener("pointerdown", event => {
    event.preventDefault();
    canvas.setPointerCapture?.(event.pointerId);
    currentStroke = { color: penColors[activePen], size: activePen === "ink" ? 3 : 4, points: [canvasPoint(event)] };
    drawStroke(currentStroke);
  });
  canvas.addEventListener("pointermove", event => {
    if (!currentStroke) return;
    const point = canvasPoint(event);
    const previous = currentStroke.points[currentStroke.points.length - 1];
    if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) < 2) return;
    currentStroke.points.push(point);
    // Draw only the newest segment so the paper stays responsive.
    context.strokeStyle = currentStroke.color;
    context.lineWidth = currentStroke.size;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(previous.x, previous.y);
    context.lineTo(point.x, point.y);
    context.stroke();
  });
  canvas.addEventListener("pointerup", () => {
    if (!currentStroke) return;
    state.handwriting.strokes.push(currentStroke);
    currentStroke = null;
    redrawHandwriting();
    snapshotHandwriting();
    persist();
  });
  canvas.addEventListener("pointercancel", () => { currentStroke = null; });

  $$(".tool-button").forEach(button => button.addEventListener("click", () => {
    activePen = button.dataset.pen;
    $$(".tool-button").forEach(item => item.classList.toggle("active", item === button));
  }));
  $("#undo-sketch").addEventListener("click", () => {
    state.handwriting.strokes.pop();
    redrawHandwriting(); snapshotHandwriting(); persist(); toast("Last stroke removed");
  });
  $("#clear-sketch").addEventListener("click", () => {
    state.handwriting.strokes = [];
    redrawHandwriting(); snapshotHandwriting(); persist(); toast("Sketch cleared");
  });
  $("#sketch-title").addEventListener("input", event => {
    state.handwriting.title = event.target.value;
    $("#sketch-heading-title").textContent = event.target.value || "Untitled sketch";
    snapshotHandwriting();
    persist();
  });

  // ---- Wiki export ----------------------------------------------------------
  const exportModal = $("#export-modal");

  function closeExportModal() {
    exportModal.hidden = true;
  }

  function folderContents(folder) {
    const folderId = folder.id;
    const notes = state.notes.filter(note => (note.folder || "biology") === folderId);
    const cards = state.cards.filter(card => (card.folder || "biology") === folderId);
    const mindmaps = state.mindmap && (state.mindmap.folder || "biology") === folderId ? [state.mindmap] : [];
    const handwriting = state.handwriting && (state.handwriting.folder || "biology") === folderId ? [state.handwriting] : [];
    return { ...folder, notes, cards, mindmaps, handwriting };
  }

  function exportFolders() {
    const folders = Array.isArray(state.folders) && state.folders.length
      ? state.folders
      : [{ id: "biology", name: "Biology" }];
    return folders.map(folderContents);
  }

  function noteMarkdown(note) {
    const tags = (note.tags || []).map(tag => `#${tag}`).join(" ");
    return `#### ${note.title || "Untitled note"}\n\n${note.body || ""}\n\n${tags ? `Tags: ${tags}` : ""}`;
  }

  function cardMarkdown(card) {
    const tags = (card.tags || []).map(tag => `#${tag}`).join(" ");
    return `#### ${card.question}\n\n**Answer:** ${card.answer}\n\n${tags ? `Tags: ${tags}` : ""}`;
  }

  function mapMarkdown(map) {
    return `#### ${map.title || "Mindmap"}\n\n${map.nodes.map(node => `- ${node.label}`).join("\n")}`;
  }

  function sketchMarkdown(sketch) {
    return `#### ${sketch.title || "Untitled sketch"}\n\nHandwritten sketch saved in this workspace.`;
  }

  function jsonExport() {
    return JSON.stringify({
      app: "Flashy",
      version: 1,
      exportedAt: new Date().toISOString(),
      folders: exportFolders()
    }, null, 2);
  }

  function markdownExport() {
    const folderSections = exportFolders().map(folder => {
      const sections = [`## ${folder.name}`];
      if (folder.notes.length) sections.push(`### Notes\n\n${folder.notes.map(noteMarkdown).join("\n\n")}`);
      if (folder.cards.length) sections.push(`### Flashcards\n\n${folder.cards.map(cardMarkdown).join("\n\n")}`);
      if (folder.mindmaps.length) sections.push(`### Mindmaps\n\n${folder.mindmaps.map(mapMarkdown).join("\n\n")}`);
      if (folder.handwriting.length) sections.push(`### Handwriting\n\n${folder.handwriting.map(sketchMarkdown).join("\n\n")}`);
      return sections.join("\n\n");
    });
    return `# Flashy wiki\n\n${folderSections.join("\n\n")}\n`;
  }

  function slug(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "untitled";
  }

  function zipFiles() {
    const files = [];
    exportFolders().forEach(folder => {
      const folderPath = folder.name;
      files.push({
        path: `${folderPath}/README.md`,
        content: `## ${folder.name}\n\n${folder.notes.length} notes · ${folder.cards.length} cards · ${folder.mindmaps.length} mindmaps · ${folder.handwriting.length} sketches`
      });
      folder.notes.forEach(note => files.push({
        path: `${folderPath}/notes/${slug(note.title || "untitled-note")}-${slug(note.id)}.md`,
        content: noteMarkdown(note)
      }));
      folder.cards.forEach(card => files.push({
        path: `${folderPath}/cards/${slug(card.question)}-${slug(card.id)}.md`,
        content: cardMarkdown(card)
      }));
      folder.mindmaps.forEach(map => files.push({
        path: `${folderPath}/mindmaps/${slug(map.title || "mindmap")}.json`,
        content: JSON.stringify(map, null, 2)
      }));
      folder.handwriting.forEach(sketch => files.push({
        path: `${folderPath}/handwriting/${slug(sketch.title || "sketch")}.json`,
        content: JSON.stringify(sketch, null, 2)
      }));
    });
    return files;
  }

  const crcTable = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1;
    }
    crcTable[index] = value;
  }

  function crc32(data) {
    let crc = 0xFFFFFFFF;
    for (const byte of data) crc = crcTable[(crc ^ byte) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function createZip(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    files.forEach(file => {
      const name = encoder.encode(file.path);
      const data = encoder.encode(file.content);
      const crc = crc32(data);
      const local = new Uint8Array(30);
      const localView = new DataView(local.buffer);
      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, 0, true);
      localView.setUint16(12, 0, true);
      localView.setUint32(14, crc, true);
      localView.setUint32(18, data.length, true);
      localView.setUint32(22, data.length, true);
      localView.setUint16(26, name.length, true);
      localView.setUint16(28, 0, true);
      localParts.push(local, name, data);

      const central = new Uint8Array(46);
      const centralView = new DataView(central.buffer);
      centralView.setUint32(0, 0x02014b50, true);
      centralView.setUint16(4, 20, true);
      centralView.setUint16(6, 20, true);
      centralView.setUint16(8, 0x0800, true);
      centralView.setUint16(10, 0, true);
      centralView.setUint16(12, 0, true);
      centralView.setUint16(14, 0, true);
      centralView.setUint32(16, crc, true);
      centralView.setUint32(20, data.length, true);
      centralView.setUint32(24, data.length, true);
      centralView.setUint16(28, name.length, true);
      centralView.setUint16(30, 0, true);
      centralView.setUint16(32, 0, true);
      centralView.setUint16(34, 0, true);
      centralView.setUint16(36, 0, true);
      centralView.setUint32(38, 0, true);
      centralView.setUint32(42, offset, true);
      centralParts.push(central, name);
      offset += local.length + name.length + data.length;
    });
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array(22);
    const endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);
    endView.setUint16(20, 0, true);
    return new Blob([...localParts, ...centralParts, end], { type: "application/zip" });
  }

  function downloadExport() {
    const format = $("#export-modal input[name='export-format']:checked")?.value || "json";
    let blob;
    let filename;
    if (format === "markdown") {
      blob = new Blob([markdownExport()], { type: "text/markdown" });
      filename = "flashy-wiki.md";
    } else if (format === "zip") {
      blob = createZip(zipFiles());
      filename = "flashy-wiki.zip";
    } else {
      blob = new Blob([jsonExport()], { type: "application/json" });
      filename = "flashy-wiki.json";
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    closeExportModal();
    toast(`Exported ${filename}`);
  }

  $("#export-wiki").addEventListener("click", () => { exportModal.hidden = false; });
  $("#close-export").addEventListener("click", closeExportModal);
  exportModal.addEventListener("click", event => { if (event.target === exportModal) closeExportModal(); });
  $("#download-export").addEventListener("click", downloadExport);

  // ---- Global search ---------------------------------------------------------
  const searchModal = $("#search-modal");
  const searchInput = $("#global-search-input");
  let searchResults = [];

  function openSearch() {
    searchModal.hidden = false;
    searchInput.value = "";
    renderSearchResults("");
    setTimeout(() => searchInput.focus(), 30);
  }
  function closeSearch() {
    searchModal.hidden = true;
  }

  function renderSearchResults(query) {
    const normalized = query.trim().toLowerCase();
    const results = [];
    state.notes.forEach(note => {
      if (!normalized || `${note.title} ${note.body} ${note.tags.join(" ")}`.toLowerCase().includes(normalized)) {
        results.push({ type: "note", id: note.id, title: note.title, subtitle: `Note · ${note.tags.map(tag => `#${tag}`).join(" ")}`, icon: "N" });
      }
    });
    state.cards.forEach(card => {
      if (!normalized || `${card.question} ${card.answer} ${card.tags.join(" ")}`.toLowerCase().includes(normalized)) {
        results.push({ type: "card", id: card.id, title: card.question, subtitle: "Flashcard · Biology deck", icon: "C" });
      }
    });
    state.mindmap.nodes.forEach(node => {
      if (!normalized || node.label.toLowerCase().includes(normalized)) {
        results.push({ type: "map", id: node.id, title: node.label, subtitle: "Mindmap · Cell membrane map", icon: "M" });
      }
    });
    searchResults = results.slice(0, 8);
    const container = $("#search-results");
    container.innerHTML = searchResults.length ? searchResults.map((result, index) => `
      <button class="search-result ${index === 0 ? "active" : ""}" data-result-index="${index}">
        <span class="result-icon ${result.type === "map" ? "map" : result.type === "card" ? "card" : ""}">${result.icon}</span>
        <span><strong>${escapeHtml(result.title)}</strong><small>${escapeHtml(result.subtitle)}</small></span>
        <span>↗</span>
      </button>
    `).join("") : `<div class="search-empty">No matches. Try a broader word or tag.</div>`;
    $$("[data-result-index]", container).forEach(button => button.addEventListener("click", () => openSearchResult(searchResults[Number(button.dataset.resultIndex)])));
  }

  function openSearchResult(result) {
    if (!result) return;
    closeSearch();
    if (result.type === "note") {
      switchView("notes");
      selectNote(result.id);
    } else if (result.type === "card") {
      switchView("study");
      state.currentCardId = result.id;
      renderCard();
      persist();
    } else {
      switchView("mindmap");
      selectMapNode(result.id);
      renderMindmap();
    }
  }

  $("#search-trigger").addEventListener("click", openSearch);
  $("#close-search").addEventListener("click", closeSearch);
  searchModal.addEventListener("click", event => { if (event.target === searchModal) closeSearch(); });
  searchInput.addEventListener("input", event => renderSearchResults(event.target.value));
  searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      openSearchResult(searchResults[0]);
    }
  });

  // ---- Keyboard shortcuts ----------------------------------------------------
  document.addEventListener("keydown", event => {
    const typing = ["INPUT", "TEXTAREA"].includes(event.target.tagName) || event.target.isContentEditable;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
      return;
    }
    if (event.key === "Escape") {
      closeSearch();
      closeExportModal();
      closeSidebar();
      return;
    }
    if (!typing && !searchModal.hidden) return;
    if (!typing && event.code === "Space" && state.currentView === "study") {
      event.preventDefault();
      toggleAnswer();
    }
    if (!typing && state.currentView === "study" && ["1", "2", "3", "4"].includes(event.key)) {
      const ratings = ["again", "hard", "good", "easy"];
      rateCard(ratings[Number(event.key) - 1]);
    }
  });

  // ---- Initial paint ---------------------------------------------------------
  setTheme(state.theme);
  switchView(state.currentView || "study");
  renderCard();
  renderNotes();
  selectNote(state.currentNoteId);
  renderMindmap();
  redrawHandwriting();
  $("#sketch-title").value = state.handwriting.title || "Membrane sketch";
  $("#sketch-heading-title").textContent = state.handwriting.title || "Untitled sketch";
  persist();
})();
