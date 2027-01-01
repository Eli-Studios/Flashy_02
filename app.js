/* Flashy — local-first workspaces, flashcards, notes, maps, canvases, and exams. */
(() => {
  const STORAGE_KEY = "flashy-workspace-v2";
  const LEGACY_KEYS = ["flashy-workspace-v1", "sundial-workspace-v1"];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const DAY = 86400000;

  function todayISO() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  function addDays(iso, days) {
    const date = new Date(`${iso}T12:00:00`);
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  function daysUntil(iso) {
    if (!iso) return null;
    return Math.round((new Date(`${iso}T12:00:00`) - new Date(`${todayISO()}T12:00:00`)) / DAY);
  }
  function slug(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "untitled";
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;"
    })[character]);
  }

  const defaultCards = [
    { id: "cm-1", question: "What are the main functions of the cell membrane?", answer: "The membrane controls transport, separates the cell from its environment, and enables communication between cells.", interval: 1, ease: 2.5, due: true, tags: ["membranes"], folder: "biology" },
    { id: "cm-2", question: "How does active transport differ from passive transport?", answer: "Active transport uses energy to move substances against their gradient; passive transport relies on diffusion or osmosis.", interval: 1, ease: 2.5, due: true, tags: ["transport"], folder: "biology" },
    { id: "cm-3", question: "What is the role of phospholipids in the membrane?", answer: "Phospholipids form a flexible bilayer. Their hydrophilic heads face the aqueous environment while their tails form a protective interior.", interval: 2, ease: 2.5, due: true, tags: ["membranes", "chemistry"], folder: "biology" },
    { id: "cm-4", question: "Why is the membrane described as semi-permeable?", answer: "It allows certain substances to pass while restricting others. Small, nonpolar molecules can cross more easily than large or charged particles.", interval: 2, ease: 2.5, due: true, tags: ["transport"], folder: "biology" },
    { id: "cm-5", question: "What happens when a cell is placed in a hypotonic solution?", answer: "Water enters the cell by osmosis. Without a cell wall or other protection, the cell may swell and eventually burst.", interval: 3, ease: 2.5, due: false, tags: ["transport"], folder: "biology" },
    { id: "cm-6", question: "How do membrane proteins contribute to cell communication?", answer: "Receptor proteins bind specific signals and trigger changes inside the cell, allowing cells to respond to their environment.", interval: 4, ease: 2.5, due: false, tags: ["communication"], folder: "biology" }
  ];
  const philosophyCards = [
    { id: "ph-1", question: "What distinguishes a valid argument from a sound argument?", answer: "A valid argument has a conclusion that follows from its premises. A sound argument is valid and has true premises.", interval: 1, ease: 2.5, due: true, tags: ["logic"], folder: "philosophy" },
    { id: "ph-2", question: "What is the difference between deductive and inductive reasoning?", answer: "Deductive reasoning guarantees the conclusion when the premises are true. Inductive reasoning makes the conclusion probable.", interval: 2, ease: 2.5, due: true, tags: ["reasoning"], folder: "philosophy" }
  ];
  const computerCards = [
    { id: "cs-1", question: "What does Big O notation describe?", answer: "Big O notation describes how an algorithm's runtime or memory grows as input size increases.", interval: 1, ease: 2.5, due: true, tags: ["algorithms"], folder: "computer-science" },
    { id: "cs-2", question: "When is a hash table preferable to a sorted array?", answer: "A hash table is preferable when fast key lookups and average constant-time insertion matter more than ordered iteration.", interval: 2, ease: 2.5, due: true, tags: ["data-structures"], folder: "computer-science" }
  ];
  const defaultNotes = [
    { id: "n1", title: "Cell membrane structure", body: "The cell membrane is a flexible bilayer, not a solid wall. It separates the cell from its environment while allowing controlled exchange.\n\nKey ideas:\n• phospholipid arrangement\n• selective transport\n• communication with receptor proteins", tags: ["biology", "unit-3"], folder: "biology" },
    { id: "n2", title: "Phospholipid bilayer", body: "Phospholipids have a hydrophilic head and two hydrophobic tails. In water, they arrange into a bilayer with heads facing the aqueous environments and tails tucked inside.\n\nThis arrangement creates a barrier to many charged or large molecules.", tags: ["biology", "chemistry"], folder: "biology" },
    { id: "n3", title: "Active vs passive transport", body: "Passive transport moves substances down their concentration gradient without adding energy. Active transport uses cellular energy to move substances against a gradient.", tags: ["biology", "transport"], folder: "biology" },
    { id: "n4", title: "Cell communication", body: "Cells respond to signals through receptor proteins. A signal can change a cell’s behavior without the signal molecule entering the cell.", tags: ["biology", "communication"], folder: "biology" }
  ];
  const philosophyNotes = [
    { id: "pn-1", title: "Validity and soundness", body: "Validity concerns the relationship between premises and conclusion. Soundness also requires true premises.", tags: ["philosophy", "logic"], folder: "philosophy" },
    { id: "pn-2", title: "Deductive reasoning", body: "Deductive arguments aim for necessary conclusions rather than merely probable ones.", tags: ["philosophy", "reasoning"], folder: "philosophy" }
  ];
  const computerNotes = [
    { id: "cn-1", title: "Algorithm complexity", body: "Complexity describes growth with input size. Start with the operation that dominates the algorithm.", tags: ["computer-science", "algorithms"], folder: "computer-science" },
    { id: "cn-2", title: "Hash tables", body: "Hash tables provide average constant-time lookup when the hash function distributes keys well.", tags: ["computer-science", "data-structures"], folder: "computer-science" }
  ];

  function makeMindmap(folder, title, root, children) {
    const rootId = `root-${folder}`;
    const nodes = [{ id: rootId, label: root, x: 450, y: 285, parent: null }];
    children.forEach((label, index) => nodes.push({
      id: `${rootId}-${index + 1}`,
      label,
      x: index % 2 === 0 ? 690 : 205,
      y: 125 + index * 120,
      parent: rootId
    }));
    return { id: `map-${folder}`, title, folder, selectedId: rootId, zoom: 1, nodes };
  }
  function makeCanvas(folder, title, tags) {
    return { id: `canvas-${folder}`, title, strokes: [], savedImage: null, tags, folder };
  }
  function makeExam(folder, title, date) {
    return { id: `exam-${folder}-${Date.now()}`, title, date, folder };
  }

  function freshState() {
    const exam = makeExam("biology", "Unit 3 exam", addDays(todayISO(), 14));
    return {
      folders: [
        { id: "biology", name: "Biology" },
        { id: "philosophy", name: "Philosophy" },
        { id: "computer-science", name: "Computer science" }
      ],
      cards: [...defaultCards, ...philosophyCards, ...computerCards],
      notes: [...defaultNotes, ...philosophyNotes, ...computerNotes],
      mindmaps: [
        makeMindmap("biology", "Cell membrane map", "Cell membrane", ["Phospholipid bilayer", "Selective transport", "Cell communication"]),
        makeMindmap("philosophy", "Logic map", "Argument", ["Validity", "Soundness", "Deductive reasoning"]),
        makeMindmap("computer-science", "Algorithms map", "Algorithm", ["Time complexity", "Space complexity"])
      ],
      canvases: [
        makeCanvas("biology", "Membrane sketch", ["biology", "diagrams"]),
        makeCanvas("philosophy", "Argument sketch", ["philosophy"]),
        makeCanvas("computer-science", "Algorithm sketch", ["computer-science"])
      ],
      exams: [exam],
      currentFolderId: "biology",
      currentView: "study",
      currentCardId: "cm-1",
      currentNoteId: "n1",
      currentMindmapId: "map-biology",
      currentCanvasId: "canvas-biology",
      currentExamId: exam.id,
      ratedToday: 0,
      theme: "paper"
    };
  }

  function normalizeState(saved, base) {
    const merged = { ...base, ...saved };
    const mergeMissing = (savedItems, baseItems) => {
      const items = Array.isArray(savedItems) ? [...savedItems] : [];
      baseItems.forEach(baseItem => {
        if (!items.some(item => item.id === baseItem.id)) items.push(baseItem);
      });
      return items;
    };
    merged.folders = Array.isArray(saved.folders) && saved.folders.length ? saved.folders : base.folders;
    merged.cards = mergeMissing(saved.cards, base.cards);
    merged.notes = mergeMissing(saved.notes, base.notes);
    const savedMaps = Array.isArray(saved.mindmaps)
      ? saved.mindmaps
      : saved.mindmap
        ? [{ ...saved.mindmap, id: saved.mindmap.id || "map-biology" }]
        : [];
    merged.mindmaps = mergeMissing(savedMaps, base.mindmaps);
    const savedCanvases = Array.isArray(saved.canvases)
      ? saved.canvases
      : saved.handwriting
        ? [{ ...saved.handwriting, id: saved.handwriting.id || "canvas-biology", strokes: saved.handwriting.strokes || [], tags: saved.handwriting.tags || ["biology"] }]
        : [];
    merged.canvases = mergeMissing(savedCanvases, base.canvases);
    merged.exams = Array.isArray(saved.exams) ? saved.exams : base.exams;
    const matchedFolder = merged.folders.find(folder => folder.name === saved.project);
    merged.currentFolderId = saved.currentFolderId || matchedFolder?.id || "biology";
    if (!merged.folders.some(folder => folder.id === merged.currentFolderId)) merged.currentFolderId = merged.folders[0].id;
    return merged;
  }

  let state = freshState();
  try {
    const savedRaw = localStorage.getItem(STORAGE_KEY) || LEGACY_KEYS.map(key => localStorage.getItem(key)).find(value => value);
    const saved = savedRaw ? JSON.parse(savedRaw) : null;
    if (saved) state = normalizeState(saved, freshState());
  } catch (error) {
    // A malformed local snapshot should never prevent the workspace from opening.
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) { /* private mode can disable storage */ }
  }

  let toastTimer;
  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove("show"), 2800);
  }

  function activeFolder() {
    return state.folders.find(folder => folder.id === state.currentFolderId) || state.folders[0];
  }
  function activeItems(key) {
    const folder = activeFolder();
    return (state[key] || []).filter(item => (item.folder || "biology") === folder.id);
  }
  function currentCard() {
    const cards = activeItems("cards");
    return cards.find(card => card.id === state.currentCardId) || cards[0] || null;
  }
  function currentNote() {
    const notes = activeItems("notes");
    return notes.find(note => note.id === state.currentNoteId) || notes[0] || null;
  }
  function currentMindmap() {
    const maps = activeItems("mindmaps");
    return maps.find(map => map.id === state.currentMindmapId) || maps[0] || null;
  }
  function currentCanvas() {
    const canvases = activeItems("canvases");
    return canvases.find(canvas => canvas.id === state.currentCanvasId) || canvases[0] || null;
  }
  function currentExam() {
    const exams = activeItems("exams");
    return exams.find(exam => exam.id === state.currentExamId) || exams[0] || null;
  }
  function isDue(card) {
    return card.due || (card.nextReviewDate && card.nextReviewDate <= todayISO());
  }
  function dueCards() {
    return activeItems("cards").filter(isDue);
  }
  function resetCurrentIds() {
    state.currentCardId = activeItems("cards")[0]?.id || null;
    state.currentNoteId = activeItems("notes")[0]?.id || null;
    state.currentMindmapId = activeItems("mindmaps")[0]?.id || null;
    state.currentCanvasId = activeItems("canvases")[0]?.id || null;
    state.currentExamId = activeItems("exams")[0]?.id || null;
  }

  // ---- Navigation, workspaces, and themes -----------------------------------
  const viewNames = { study: "Study", notes: "Notes", mindmap: "Mindmaps", handwriting: "Canvases" };
  const viewLabels = { study: "Unit 3", notes: "Notes", mindmap: "Mindmap", handwriting: "Canvases" };

  function updateWorkspaceLabels() {
    const folder = activeFolder();
    $$(".view").forEach(section => {
      const eyebrow = $(".heading-eyebrow", section);
      if (eyebrow) eyebrow.innerHTML = `${escapeHtml(folder.name)} <span>/</span> ${viewLabels[section.dataset.view] || ""}`;
    });
    $("#breadcrumb").innerHTML = `<span>${escapeHtml(folder.name)}</span><span class="breadcrumb-slash">/</span><span>${escapeHtml(viewNames[state.currentView] || "Study")}</span>`;
  }

  function switchView(view) {
    if (!viewNames[view]) view = "study";
    state.currentView = view;
    $$(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === view));
    $$(".view").forEach(section => section.classList.toggle("active", section.dataset.view === view));
    updateWorkspaceLabels();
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
    if (meta) meta.setAttribute("content", theme === "dark" ? "#151816" : theme === "light" ? "#f7f7f5" : "#e9e4da");
    persist();
  }

  function renderProjects() {
    const list = $("#project-list");
    list.innerHTML = state.folders.map(folder => {
      const count = ["cards", "notes", "mindmaps", "canvases", "exams"].reduce((sum, key) => sum + state[key].filter(item => (item.folder || "biology") === folder.id).length, 0);
      const dot = folder.id === "biology" ? "biology" : folder.id === "philosophy" ? "philosophy" : folder.id === "computer-science" ? "computer" : "";
      return `<button class="project-item ${folder.id === state.currentFolderId ? "active" : ""}" data-folder-id="${escapeHtml(folder.id)}"><span class="project-dot ${dot}"></span><span>${escapeHtml(folder.name)}</span><span class="project-count">${count}</span></button>`;
    }).join("");
    $$("[data-folder-id]", list).forEach(button => button.addEventListener("click", () => switchWorkspace(button.dataset.folderId)));
  }

  function renderWorkspace() {
    renderProjects();
    renderCard();
    renderNotes();
    const note = currentNote();
    if (note) selectNote(note.id);
    else clearNoteEditor();
    renderMindmap();
    renderCanvases();
    const canvas = currentCanvas();
    if (canvas) selectCanvas(canvas.id);
    else redrawHandwriting();
    renderExam();
    updateWorkspaceLabels();
  }

  function switchWorkspace(id) {
    if (!state.folders.some(folder => folder.id === id)) return;
    state.currentFolderId = id;
    resetCurrentIds();
    renderWorkspace();
    switchView(state.currentView || "study");
    toast(`${activeFolder().name} workspace selected`);
  }

  function openDialog(selector) { $(selector).hidden = false; }
  function closeDialog(selector) { $(selector).hidden = true; }

  function createWorkspace() {
    const name = $("#workspace-name").value.trim();
    if (!name) { toast("Give the workspace a name first"); return; }
    const baseId = slug(name);
    let id = baseId;
    while (state.folders.some(folder => folder.id === id)) id = `${baseId}-${Date.now()}`;
    state.folders.push({ id, name });
    state.mindmaps.push(makeMindmap(id, `${name} map`, name, ["Main idea", "Next idea"]));
    state.canvases.push(makeCanvas(id, "Untitled canvas", [id]));
    state.currentFolderId = id;
    resetCurrentIds();
    closeDialog("#workspace-modal");
    renderWorkspace();
    switchView("study");
    toast(`${name} workspace created`);
  }

  $$(".nav-item").forEach(button => button.addEventListener("click", () => switchView(button.dataset.view)));
  $$("[data-open-view]").forEach(button => button.addEventListener("click", () => switchView(button.dataset.openView)));
  $$(".theme-switch button").forEach(button => button.addEventListener("click", () => setTheme(button.dataset.theme)));
  $("#mobile-menu").addEventListener("click", openSidebar);
  $("#sidebar-close").addEventListener("click", closeSidebar);
  $("#sidebar-scrim").addEventListener("click", closeSidebar);
  $(".brand").addEventListener("click", event => { event.preventDefault(); switchView("study"); });
  $("#add-project").addEventListener("click", () => { openDialog("#workspace-modal"); $("#workspace-name").value = ""; setTimeout(() => $("#workspace-name").focus(), 30); });
  $("#create-workspace").addEventListener("click", createWorkspace);
  $("#close-workspace").addEventListener("click", () => closeDialog("#workspace-modal"));

  // ---- Flashcards and exam-aware learning schedule --------------------------
  function renderCard() {
    const card = currentCard();
    const due = dueCards().length;
    $("#due-badge").textContent = due;
    $("#due-pill-text").textContent = `${due} card${due === 1 ? "" : "s"} due`;
    $("#deck-count").textContent = `${activeItems("cards").length} cards in this deck`;
    $("#rhythm-number").textContent = due;
    if (!card) {
      state.currentCardId = null;
      $("#card-index").textContent = "CARD 00";
      $("#card-question").textContent = "No cards in this workspace yet";
      $("#card-answer-text").textContent = "";
      $("#card-answer").hidden = true;
      $("#typed-answer-panel").hidden = true;
      $("#reveal-text").textContent = "Show answer";
      $("#card-label").textContent = "Question";
      $(".card-tag").textContent = "#study";
      $("#session-count").textContent = "0 of 4";
      $("#session-progress").style.width = "8%";
      $("#rhythm-progress").style.width = "8%";
      $("#rhythm-copy").textContent = "Add a card to begin this workspace’s learning schedule.";
      return;
    }
    state.currentCardId = card.id;
    $("#card-index").textContent = `CARD ${String(activeItems("cards").indexOf(card) + 1).padStart(2, "0")}`;
    $("#card-question").textContent = card.question || "Untitled card";
    $("#card-answer-text").textContent = card.answer || "";
    $("#card-answer").hidden = true;
    $("#typed-answer-panel").hidden = true;
    $("#typed-answer").value = "";
    $("#ai-result").hidden = true;
    $("#ai-status").textContent = "Runs locally · model loads on first check";
    $("#reveal-text").textContent = "Show answer";
    $("#card-label").textContent = "Question";
    $(".card-tag").textContent = `#${card.tags?.[0] || "study"}`;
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
    if (state.currentView !== "study" || !currentCard()) return;
    const answer = $("#card-answer");
    answer.hidden = !answer.hidden;
    $("#typed-answer-panel").hidden = answer.hidden;
    $("#reveal-text").textContent = answer.hidden ? "Show answer" : "Hide answer";
    $("#card-label").textContent = answer.hidden ? "Question" : "Answer revealed";
  }

  function reviewText(card) {
    const days = daysUntil(card.nextReviewDate);
    return days <= 0 ? "today" : `${days} days`;
  }

  function rateCard(rating) {
    const card = currentCard();
    if (!card) return;
    const oldInterval = Number(card.interval) || 1;
    const oldEase = Number(card.ease) || 2.5;
    let interval;
    let ease;
    let nextDate;
    if (rating === "again") {
      interval = 1;
      ease = Math.max(1.3, oldEase - 0.2);
      nextDate = todayISO();
    } else if (rating === "hard") {
      interval = Math.max(1, oldInterval * 1.15);
      ease = Math.max(1.3, oldEase - 0.15);
      nextDate = addDays(todayISO(), Math.max(1, Math.round(interval)));
    } else if (rating === "good") {
      interval = Math.max(2, oldInterval * oldEase);
      ease = oldEase;
      nextDate = addDays(todayISO(), Math.round(interval));
    } else {
      interval = Math.max(3, oldInterval * oldEase * 1.25);
      ease = oldEase + 0.2;
      nextDate = addDays(todayISO(), Math.round(interval));
    }

    // An exam cap makes the scheduler finish reviews before the exam date.
    const exam = currentExam();
    const daysLeft = exam ? daysUntil(exam.date) : null;
    if (rating !== "again" && exam && daysLeft >= 0) {
      const cap = addDays(todayISO(), Math.max(0, daysLeft - 1));
      if (nextDate > cap) nextDate = cap;
    }

    card.interval = interval;
    card.ease = ease;
    card.nextReviewDate = nextDate;
    card.due = nextDate <= todayISO();
    card.lastRating = rating;
    card.lastReviewed = todayISO();
    state.ratedToday += 1;
    persist();
    const next = activeItems("cards").find(item => item.id !== card.id && isDue(item)) || activeItems("cards").find(item => item.id !== card.id);
    if (next) state.currentCardId = next.id;
    renderCard();
    renderExam();
    toast(rating === "again" ? "Review again today" : `Next review in ${reviewText(card)}`);
  }

  $$(".rating-buttons button").forEach(button => button.addEventListener("click", () => rateCard(button.dataset.rating)));
  $("#reveal-button").addEventListener("click", toggleAnswer);
  $("#flashcard").addEventListener("click", event => { if (!event.target.closest("button")) toggleAnswer(); });

  // ---- Card editor -----------------------------------------------------------
  function openCardEditor() {
    const card = currentCard();
    if (!card) { newCard(); return; }
    $("#card-question-input").value = card.question || "";
    $("#card-answer-input").value = card.answer || "";
    $("#card-tags-input").value = (card.tags || []).join(", ");
    openDialog("#card-modal");
  }
  function newCard() {
    const folder = activeFolder();
    const card = { id: `card-${Date.now()}`, question: "", answer: "", interval: 1, ease: 2.5, due: true, nextReviewDate: todayISO(), tags: [folder.id], folder: folder.id };
    state.cards.unshift(card);
    state.currentCardId = card.id;
    persist();
    renderCard();
    openCardEditor();
    toast("A fresh card is ready");
  }
  function autoSaveCard() {
    const card = currentCard();
    if (!card) return;
    card.question = $("#card-question-input").value;
    card.answer = $("#card-answer-input").value;
    card.tags = $("#card-tags-input").value.split(",").map(tag => tag.trim().replace(/^#/, "")).filter(Boolean);
    persist();
  }
  ["#card-question-input", "#card-answer-input", "#card-tags-input"].forEach(selector => $(selector).addEventListener("input", autoSaveCard));
  $(".card-more").addEventListener("click", openCardEditor);
  $("#new-card-button").addEventListener("click", newCard);
  $("#card-editor-new").addEventListener("click", newCard);
  $("#card-editor-done").addEventListener("click", () => { autoSaveCard(); renderCard(); closeDialog("#card-modal"); });
  $("#close-card").addEventListener("click", () => { autoSaveCard(); renderCard(); closeDialog("#card-modal"); });

  // ---- Typed answers and a tiny local semantic model ------------------------
  let semanticExtractor = null;
  let semanticModelPromise = null;
  function setAiStatus(message) { $("#ai-status").textContent = message; }
  function cosineSimilarity(a, b) {
    const dot = a.reduce((sum, value, index) => sum + value * b[index], 0);
    const normA = Math.sqrt(a.reduce((sum, value) => sum + value * value, 0));
    const normB = Math.sqrt(b.reduce((sum, value) => sum + value * value, 0));
    return normA && normB ? dot / (normA * normB) : 0;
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
          if (progress.status === "progress" && progress.progress != null) setAiStatus(`Downloading model · ${Math.round(progress.progress)}%`);
          else if (progress.status === "ready") setAiStatus("Semantic model ready · runs on this device");
        }
      });
      semanticExtractor = extractor;
      return extractor;
    })();
    return semanticModelPromise;
  }
  async function checkTypedAnswer() {
    const typed = $("#typed-answer").value.trim();
    const card = currentCard();
    if (!typed) { setAiStatus("Type an answer first"); return; }
    if (!card?.answer) { setAiStatus("This card has no reference answer"); return; }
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
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") { event.preventDefault(); checkTypedAnswer(); }
  });

  // ---- Notes -----------------------------------------------------------------
  let activeTag = "all";
  function updateNotePlaceholder() {
    $("#note-title-placeholder").hidden = $("#note-title").value.length > 0;
  }
  function clearNoteEditor() {
    $("#note-title").value = "";
    $("#note-body").value = "";
    $("#note-tags").value = "";
    updateNotePlaceholder();
    $("#editor-status").textContent = "No note selected";
    $("#save-state").textContent = "Changes save automatically";
  }
  function renderNotes() {
    const notes = activeItems("notes");
    $("#notes-count").textContent = `${notes.length} notes`;
    const tags = [...new Set(notes.flatMap(note => note.tags || []))];
    if (activeTag !== "all" && !tags.includes(activeTag)) activeTag = "all";
    $("#tag-filter").innerHTML = `<button class="${activeTag === "all" ? "active" : ""}" data-tag="all">All</button>` + tags.map(tag => `<button class="${activeTag === tag ? "active" : ""}" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`).join("");
    $$("[data-tag]", $("#tag-filter")).forEach(button => button.addEventListener("click", () => { activeTag = button.dataset.tag; renderNotes(); }));
    const filtered = notes.filter(note => activeTag === "all" || (note.tags || []).includes(activeTag));
    const list = $("#note-list");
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
    const note = activeItems("notes").find(item => item.id === id);
    if (!note) return;
    state.currentNoteId = id;
    $("#note-title").value = note.title || "";
    $("#note-body").value = note.body || "";
    $("#note-tags").value = (note.tags || []).join(", ");
    updateNotePlaceholder();
    $("#editor-status").textContent = "Editing note";
    $("#save-state").textContent = "Changes save automatically";
    renderNotes();
    persist();
  }
  function addNote() {
    const folder = activeFolder();
    const id = `note-${Date.now()}`;
    state.notes.unshift({ id, title: "", body: "", tags: [folder.id], folder: folder.id });
    state.currentNoteId = id;
    activeTag = "all";
    switchView("notes");
    selectNote(id);
    toast("A fresh note is ready");
  }
  function autoSaveNote() {
    const note = state.notes.find(item => item.id === state.currentNoteId && (item.folder || "biology") === activeFolder().id);
    if (!note) return;
    note.title = $("#note-title").value;
    note.body = $("#note-body").value;
    note.tags = $("#note-tags").value.split(",").map(tag => tag.trim().replace(/^#/, "")).filter(Boolean);
    updateNotePlaceholder();
    persist();
    renderNotes();
    $("#save-state").textContent = "Saved automatically";
  }
  ["#note-title", "#note-body", "#note-tags"].forEach(selector => $(selector).addEventListener("input", autoSaveNote));
  $("#add-note").addEventListener("click", addNote);
  $("#new-note-button").addEventListener("click", addNote);
  $("#related-note-button").addEventListener("click", () => {
    const note = activeItems("notes").find(item => item.id !== state.currentNoteId);
    if (note) { switchView("notes"); selectNote(note.id); }
    else addNote();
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
    const map = currentMindmap();
    if (!map) return null;
    return map.nodes.find(node => node.id === map.selectedId) || map.nodes[0];
  }
  function renderMindmap() {
    const map = currentMindmap();
    if (!map) {
      svg.innerHTML = "";
      $("#selected-node-label").textContent = "No map yet";
      $("#node-label").value = "";
      $("#view-mindmap h1").textContent = "Mindmaps";
      return;
    }
    state.currentMindmapId = map.id;
    svg.innerHTML = "";
    map.nodes.filter(node => node.parent).forEach(node => {
      const parent = map.nodes.find(item => item.id === node.parent);
      if (!parent) return;
      svg.appendChild(svgElement("line", { class: "map-edge", x1: parent.x, y1: parent.y, x2: node.x, y2: node.y }));
    });
    map.nodes.forEach(node => {
      const group = svgElement("g", {
        class: `map-node${node.parent === null ? " root" : ""}${node.id === map.selectedId ? " selected" : ""}`,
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
    $("#view-mindmap h1").textContent = map.title || "Mindmap";
    $(".due-pill", $("#view-mindmap")).textContent = `${map.nodes.length} branches`;
  }
  function selectMapNode(id) {
    const map = currentMindmap();
    if (!map) return;
    map.selectedId = id;
    const node = selectedMapNode();
    if (!node) return;
    $("#selected-node-label").textContent = node.label;
    $("#node-label").value = node.label;
    $$(".map-node", svg).forEach(group => group.classList.toggle("selected", group.dataset.nodeId === id));
    persist();
  }
  function updateMapZoom() {
    const map = currentMindmap();
    const zoom = map?.zoom || 1;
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
    const map = currentMindmap();
    const node = map?.nodes.find(item => item.id === mapDrag.id);
    if (!node) return;
    node.x = Math.max(90, Math.min(810, mapDrag.originalX + dx));
    node.y = Math.max(45, Math.min(525, mapDrag.originalY + dy));
    renderMindmap();
  });
  svg.addEventListener("pointerup", () => {
    if (mapDrag) { mapDrag = null; persist(); renderMindmap(); }
  });
  svg.addEventListener("pointercancel", () => { mapDrag = null; });
  $("#node-label").addEventListener("input", event => {
    const node = selectedMapNode();
    if (!node) return;
    node.label = event.target.value;
    $("#selected-node-label").textContent = node.label;
    renderMindmap();
    persist();
  });
  $("#add-map-node").addEventListener("click", () => {
    let map = currentMindmap();
    if (!map) {
      const folder = activeFolder();
      map = makeMindmap(folder.id, `${folder.name} map`, folder.name, []);
      state.mindmaps.push(map);
      state.currentMindmapId = map.id;
    }
    const parent = selectedMapNode();
    const id = `map-${Date.now()}`;
    map.nodes.push({ id, label: "New idea", x: Math.min(700, parent.x + 130), y: Math.min(480, parent.y + 90), parent: parent.id });
    map.selectedId = id;
    persist();
    renderMindmap();
    toast("Branch added — give it a name");
  });
  $("#map-zoom-in").addEventListener("click", () => {
    const map = currentMindmap();
    if (!map) return;
    map.zoom = Math.min(1.5, (map.zoom || 1) + 0.15);
    updateMapZoom(); persist();
  });
  $("#map-zoom-out").addEventListener("click", () => {
    const map = currentMindmap();
    if (!map) return;
    map.zoom = Math.max(0.7, (map.zoom || 1) - 0.15);
    updateMapZoom(); persist();
  });
  $("#map-reset").addEventListener("click", () => {
    const map = currentMindmap();
    if (!map) return;
    map.zoom = 1;
    map.selectedId = map.nodes[0]?.id;
    updateMapZoom(); renderMindmap(); persist(); toast("Map view reset");
  });

  // ---- Persistent canvas library --------------------------------------------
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
    const strokes = currentCanvas()?.strokes || [];
    strokes.forEach(drawStroke);
    $("#canvas-placeholder").hidden = strokes.length > 0;
  }
  function snapshotHandwriting() {
    const item = currentCanvas();
    if (item) item.savedImage = canvas.toDataURL("image/png");
  }
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  }
  function renderCanvases() {
    const canvases = activeItems("canvases");
    $("#canvas-count").textContent = `${canvases.length} canvas${canvases.length === 1 ? "" : "s"}`;
    const list = $("#canvas-list");
    list.innerHTML = canvases.length ? canvases.map(item => `
      <button class="canvas-list-item ${item.id === state.currentCanvasId ? "active" : ""}" data-canvas-id="${escapeHtml(item.id)}">
        <strong>${escapeHtml(item.title || "Untitled canvas")}</strong>
        <small>${item.strokes?.length || 0} strokes · saved automatically</small>
        <div class="canvas-tags">${(item.tags || []).map(tag => `#${escapeHtml(tag)}`).join(" · ")}</div>
      </button>
    `).join("") : `<div class="search-empty">No canvases yet. Create one to start drawing.</div>`;
    $$("[data-canvas-id]", list).forEach(button => button.addEventListener("click", () => selectCanvas(button.dataset.canvasId)));
  }
  function selectCanvas(id) {
    const item = activeItems("canvases").find(canvasItem => canvasItem.id === id);
    if (!item) return;
    state.currentCanvasId = id;
    $("#canvas-title").value = item.title || "";
    $("#canvas-tags").value = (item.tags || []).join(", ");
    renderCanvases();
    redrawHandwriting();
    persist();
  }
  function addCanvas() {
    const folder = activeFolder();
    const item = { id: `canvas-${Date.now()}`, title: "", strokes: [], savedImage: null, tags: [folder.id], folder: folder.id };
    state.canvases.unshift(item);
    state.currentCanvasId = item.id;
    switchView("handwriting");
    selectCanvas(item.id);
    toast("A fresh canvas is ready");
  }
  function autoSaveCanvas() {
    const item = state.canvases.find(canvasItem => canvasItem.id === state.currentCanvasId && (canvasItem.folder || "biology") === activeFolder().id);
    if (!item) return;
    item.title = $("#canvas-title").value;
    item.tags = $("#canvas-tags").value.split(",").map(tag => tag.trim().replace(/^#/, "")).filter(Boolean);
    snapshotHandwriting();
    persist();
    renderCanvases();
  }
  ["#canvas-title", "#canvas-tags"].forEach(selector => $(selector).addEventListener("input", autoSaveCanvas));
  $("#new-canvas-button").addEventListener("click", addCanvas);
  canvas.addEventListener("pointerdown", event => {
    event.preventDefault();
    if (!currentCanvas()) addCanvas();
    const item = currentCanvas();
    if (!item) return;
    canvas.setPointerCapture?.(event.pointerId);
    currentStroke = { itemId: item.id, color: penColors[activePen], size: activePen === "ink" ? 3 : 4, points: [canvasPoint(event)] };
    drawStroke(currentStroke);
  });
  canvas.addEventListener("pointermove", event => {
    if (!currentStroke) return;
    const point = canvasPoint(event);
    const previous = currentStroke.points[currentStroke.points.length - 1];
    if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) < 2) return;
    currentStroke.points.push(point);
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
    const item = state.canvases.find(canvasItem => canvasItem.id === currentStroke.itemId);
    if (item) item.strokes.push(currentStroke);
    currentStroke = null;
    redrawHandwriting();
    snapshotHandwriting();
    persist();
    renderCanvases();
  });
  canvas.addEventListener("pointercancel", () => { currentStroke = null; });
  $$(".tool-button").forEach(button => button.addEventListener("click", () => {
    activePen = button.dataset.pen;
    $$(".tool-button").forEach(item => item.classList.toggle("active", item === button));
  }));
  $("#undo-sketch").addEventListener("click", () => {
    const item = currentCanvas();
    if (!item?.strokes.length) { toast("There is no stroke to undo"); return; }
    item.strokes.pop();
    redrawHandwriting(); snapshotHandwriting(); persist(); renderCanvases(); toast("Last stroke removed");
  });
  $("#clear-sketch").addEventListener("click", () => {
    const item = currentCanvas();
    if (!item) return;
    item.strokes = [];
    redrawHandwriting(); snapshotHandwriting(); persist(); renderCanvases(); toast("Canvas cleared");
  });

  // ---- Exam scheduler --------------------------------------------------------
  function renderExam() {
    const exam = currentExam();
    if (!exam) {
      $("#exam-title").textContent = "No exam scheduled";
      $("#exam-countdown").textContent = "Add a date";
      $("#exam-schedule-copy").textContent = "Schedule an exam to cap review intervals.";
      $("#exam-progress").style.width = "0%";
      $("#exam-date").textContent = "";
      return;
    }
    const days = daysUntil(exam.date);
    $("#exam-title").textContent = exam.title;
    $("#exam-countdown").textContent = days >= 0 ? `${days} day${days === 1 ? "" : "s"} left` : "Exam date passed";
    $("#exam-schedule-copy").textContent = days >= 0
      ? `Reviews are capped ${days > 0 ? "before" : "on"} your exam date.`
      : "Add a future exam to resume exam-aware scheduling.";
    $("#exam-progress").style.width = `${days >= 0 ? Math.max(8, Math.min(100, (14 - days) / 14 * 100)) : 100}%`;
    $("#exam-date").textContent = exam.date;
  }
  function applyExamSchedule() {
    const exam = currentExam();
    if (!exam) return;
    const days = daysUntil(exam.date);
    if (days < 0) return;
    const cap = addDays(todayISO(), Math.max(0, days - 1));
    activeItems("cards").forEach(card => {
      if (!card.nextReviewDate) card.nextReviewDate = addDays(todayISO(), Number(card.interval) || 1);
      if (card.nextReviewDate > cap) card.nextReviewDate = cap;
      card.due = card.nextReviewDate <= todayISO();
    });
    persist();
  }
  function openExamModal() {
    const exam = currentExam();
    const folder = activeFolder();
    $("#exam-title-input").value = exam?.title || `${folder.name} exam`;
    $("#exam-date-input").value = exam?.date || addDays(todayISO(), 14);
    openDialog("#exam-modal");
  }
  function createExam() {
    const title = $("#exam-title-input").value.trim();
    const date = $("#exam-date-input").value;
    if (!title || !date) { toast("Add an exam name and date"); return; }
    const folder = activeFolder();
    const existing = activeItems("exams").find(exam => exam.title === title);
    let exam;
    if (existing) { existing.date = date; exam = existing; }
    else {
      exam = makeExam(folder.id, title, date);
      state.exams.push(exam);
    }
    state.currentExamId = exam.id;
    applyExamSchedule();
    closeDialog("#exam-modal");
    renderCard();
    renderExam();
    toast(`${title} scheduled · reviews capped before ${date}`);
  }
  $("#exam-button").addEventListener("click", openExamModal);
  $("#create-exam").addEventListener("click", createExam);
  $("#close-exam").addEventListener("click", () => closeDialog("#exam-modal"));

  // ---- Profile/workspace settings -------------------------------------------
  function openProfile() {
    $("#profile-workspace-name").value = activeFolder().name;
    openDialog("#profile-modal");
  }
  function autoSaveProfile() {
    const name = $("#profile-workspace-name").value.trim();
    if (!name) return;
    activeFolder().name = name;
    renderProjects();
    updateWorkspaceLabels();
    persist();
  }
  $(".profile-button").addEventListener("click", openProfile);
  $("#profile-workspace-name").addEventListener("input", autoSaveProfile);
  $("#profile-export").addEventListener("click", () => { closeDialog("#profile-modal"); openDialog("#export-modal"); });
  $("#profile-done").addEventListener("click", () => closeDialog("#profile-modal"));
  $("#close-profile").addEventListener("click", () => closeDialog("#profile-modal"));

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
  function closeSearch() { searchModal.hidden = true; }
  function renderSearchResults(query) {
    const normalized = query.trim().toLowerCase();
    const results = [];
    const matches = (text, title, subtitle, type, id, folder, extra = {}) => {
      if (!normalized || `${text}`.toLowerCase().includes(normalized)) results.push({ type, id, title, subtitle, folder, icon: type === "map" ? "M" : type === "card" ? "C" : type === "canvas" ? "K" : "N", ...extra });
    };
    state.notes.forEach(note => matches(`${note.title} ${note.body} ${(note.tags || []).join(" ")}`, note.title || "Untitled note", `Note · ${state.folders.find(folder => folder.id === note.folder)?.name || "Biology"}`, "note", note.id, note.folder));
    state.cards.forEach(card => matches(`${card.question} ${card.answer} ${(card.tags || []).join(" ")}`, card.question || "Untitled card", `Flashcard · ${state.folders.find(folder => folder.id === card.folder)?.name || "Biology"}`, "card", card.id, card.folder));
    state.mindmaps.forEach(map => map.nodes.forEach(node => matches(node.label, node.label, `Mindmap · ${map.title}`, "map", node.id, map.folder, { mapId: map.id })));
    state.canvases.forEach(item => matches(`${item.title} ${(item.tags || []).join(" ")}`, item.title || "Untitled canvas", `Canvas · ${item.strokes?.length || 0} strokes`, "canvas", item.id, item.folder));
    state.exams.forEach(exam => matches(`${exam.title} ${exam.date}`, exam.title, `Exam · ${exam.date}`, "exam", exam.id, exam.folder));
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
    if (result.folder && result.folder !== state.currentFolderId) switchWorkspace(result.folder);
    if (result.type === "note") { switchView("notes"); selectNote(result.id); }
    else if (result.type === "card") { switchView("study"); state.currentCardId = result.id; renderCard(); persist(); }
    else if (result.type === "map") { switchView("mindmap"); state.currentMindmapId = result.mapId; renderMindmap(); selectMapNode(result.id); }
    else if (result.type === "canvas") { switchView("handwriting"); selectCanvas(result.id); }
    else if (result.type === "exam") { switchView("study"); state.currentExamId = result.id; renderExam(); openExamModal(); }
  }
  $("#search-trigger").addEventListener("click", openSearch);
  $("#close-search").addEventListener("click", closeSearch);
  searchModal.addEventListener("click", event => { if (event.target === searchModal) closeSearch(); });
  searchInput.addEventListener("input", event => renderSearchResults(event.target.value));
  searchInput.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); openSearchResult(searchResults[0]); } });

  // ---- Wiki export -----------------------------------------------------------
  const exportModal = $("#export-modal");
  function closeExportModal() { exportModal.hidden = true; }
  function folderContents(folder) {
    const folderId = folder.id;
    return {
      ...folder,
      notes: state.notes.filter(note => (note.folder || "biology") === folderId),
      cards: state.cards.filter(card => (card.folder || "biology") === folderId),
      mindmaps: state.mindmaps.filter(map => (map.folder || "biology") === folderId),
      canvases: state.canvases.filter(canvasItem => (canvasItem.folder || "biology") === folderId),
      exams: state.exams.filter(exam => (exam.folder || "biology") === folderId)
    };
  }
  function exportFolders() { return state.folders.map(folderContents); }
  function noteMarkdown(note) {
    const tags = (note.tags || []).map(tag => `#${tag}`).join(" ");
    return `#### ${note.title || "Untitled note"}\n\n${note.body || ""}\n\n${tags ? `Tags: ${tags}` : ""}`;
  }
  function cardMarkdown(card) {
    const tags = (card.tags || []).map(tag => `#${tag}`).join(" ");
    return `#### ${card.question}\n\n**Answer:** ${card.answer}\n\n${tags ? `Tags: ${tags}` : ""}`;
  }
  function mapMarkdown(map) { return `#### ${map.title || "Mindmap"}\n\n${map.nodes.map(node => `- ${node.label}`).join("\n")}`; }
  function canvasMarkdown(item) { return `#### ${item.title || "Untitled canvas"}\n\nHandwritten canvas saved in this workspace.\n\n${(item.tags || []).map(tag => `#${tag}`).join(" ")}`; }
  function examMarkdown(exam) { return `#### ${exam.title}\n\n**Exam date:** ${exam.date}`; }
  function jsonExport() {
    return JSON.stringify({ app: "Flashy", version: 2, exportedAt: new Date().toISOString(), folders: exportFolders() }, null, 2);
  }
  function markdownExport() {
    const folderSections = exportFolders().map(folder => {
      const sections = [`## ${folder.name}`];
      if (folder.notes.length) sections.push(`### Notes\n\n${folder.notes.map(noteMarkdown).join("\n\n")}`);
      if (folder.cards.length) sections.push(`### Flashcards\n\n${folder.cards.map(cardMarkdown).join("\n\n")}`);
      if (folder.mindmaps.length) sections.push(`### Mindmaps\n\n${folder.mindmaps.map(mapMarkdown).join("\n\n")}`);
      if (folder.canvases.length) sections.push(`### Canvases\n\n${folder.canvases.map(canvasMarkdown).join("\n\n")}`);
      if (folder.exams.length) sections.push(`### Exams\n\n${folder.exams.map(examMarkdown).join("\n\n")}`);
      return sections.join("\n\n");
    });
    return `# Flashy wiki\n\n${folderSections.join("\n\n")}\n`;
  }
  function zipFiles() {
    const files = [];
    exportFolders().forEach(folder => {
      const folderPath = folder.name;
      files.push({ path: `${folderPath}/README.md`, content: `## ${folder.name}\n\n${folder.notes.length} notes · ${folder.cards.length} cards · ${folder.mindmaps.length} mindmaps · ${folder.canvases.length} canvases · ${folder.exams.length} exams` });
      folder.notes.forEach(note => files.push({ path: `${folderPath}/notes/${slug(note.title || "untitled-note")}-${slug(note.id)}.md`, content: noteMarkdown(note) }));
      folder.cards.forEach(card => files.push({ path: `${folderPath}/cards/${slug(card.question)}-${slug(card.id)}.md`, content: cardMarkdown(card) }));
      folder.mindmaps.forEach(map => files.push({ path: `${folderPath}/mindmaps/${slug(map.title || "mindmap")}.json`, content: JSON.stringify(map, null, 2) }));
      folder.canvases.forEach(item => files.push({ path: `${folderPath}/canvases/${slug(item.title || "canvas")}.json`, content: JSON.stringify(item, null, 2) }));
      folder.exams.forEach(exam => files.push({ path: `${folderPath}/exams/${slug(exam.title)}.json`, content: JSON.stringify(exam, null, 2) }));
    });
    return files;
  }
  const crcTable = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1;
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
    if (format === "markdown") { blob = new Blob([markdownExport()], { type: "text/markdown" }); filename = "flashy-wiki.md"; }
    else if (format === "zip") { blob = createZip(zipFiles()); filename = "flashy-wiki.zip"; }
    else { blob = new Blob([jsonExport()], { type: "application/json" }); filename = "flashy-wiki.json"; }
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
  $("#export-wiki").addEventListener("click", () => openDialog("#export-modal"));
  $("#close-export").addEventListener("click", closeExportModal);
  exportModal.addEventListener("click", event => { if (event.target === exportModal) closeExportModal(); });
  $("#download-export").addEventListener("click", downloadExport);

  // ---- Dialog backdrop cleanup and keyboard shortcuts ------------------------
  ["#workspace-modal", "#exam-modal", "#card-modal", "#profile-modal"].forEach(selector => {
    const modal = $(selector);
    modal.addEventListener("click", event => { if (event.target === modal) closeDialog(selector); });
  });
  document.addEventListener("keydown", event => {
    const typing = ["INPUT", "TEXTAREA"].includes(event.target.tagName) || event.target.isContentEditable;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openSearch(); return; }
    if (event.key === "Escape") {
      closeSearch(); closeExportModal(); closeSidebar();
      ["#workspace-modal", "#exam-modal", "#card-modal", "#profile-modal"].forEach(selector => closeDialog(selector));
      return;
    }
    if (!typing && !searchModal.hidden) return;
    if (!typing && event.code === "Space" && state.currentView === "study") { event.preventDefault(); toggleAnswer(); }
    if (!typing && state.currentView === "study" && ["1", "2", "3", "4"].includes(event.key)) {
      rateCard(["again", "hard", "good", "easy"][Number(event.key) - 1]);
    }
  });

  // ---- Initial paint ---------------------------------------------------------
  setTheme(state.theme);
  switchView(state.currentView || "study");
  renderWorkspace();
  persist();
})();
