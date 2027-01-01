
const KEY = "digitalNotes";
const THEME_KEY = "notesTheme";

const $ = id => document.getElementById(id);

let notes = [];

try {
  const savedNotes = JSON.parse(localStorage.getItem(KEY) || "[]");
  notes = Array.isArray(savedNotes) ? savedNotes : [];
} catch (error) {
  notes = [];
}

let editId = null;

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}

function persist() {
  localStorage.setItem(KEY, JSON.stringify(notes));
}

function saveNote() {
  const title = $("noteTitle").value.trim();
  const content = $("noteContent").value.trim();

  if (!title || !content) {
    alert("Please enter both a note title and note content.");
    return;
  }

  const data = {
    title,
    content,
    category: $("noteCategory").value,
    color: $("noteColor").value,
    updated: new Date().toLocaleString()
  };

  if (editId !== null) {
    notes = notes.map(note =>
      note.id === editId ? { ...note, ...data } : note
    );
  } else {
    notes.unshift({
      id: Date.now(),
      pinned: false,
      ...data
    });
  }

  persist();
  resetEditor();
  render();
}

function resetEditor() {
  editId = null;

  $("noteTitle").value = "";
  $("noteContent").value = "";
  $("noteCategory").value = "Personal";
  $("noteColor").value = "#fff3b0";

  $("editorTitle").textContent = "Create a new note";
  $("saveBtn").textContent = "＋ Save Note";
  $("cancelBtn").classList.add("hidden");
}

function editNote(id) {
  const note = notes.find(item => item.id === id);

  if (!note) return;

  editId = id;

  $("noteTitle").value = note.title;
  $("noteContent").value = note.content;
  $("noteCategory").value = note.category;
  $("noteColor").value = note.color;

  $("editorTitle").textContent = "Edit your note";
  $("saveBtn").textContent = "Update Note";
  $("cancelBtn").classList.remove("hidden");

  $("noteTitle").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteNote(id) {
  const note = notes.find(item => item.id === id);

  if (!note) return;

  if (confirm("Are you sure you want to delete this note?")) {
    notes = notes.filter(item => item.id !== id);

    if (editId === id) {
      resetEditor();
    }

    persist();
    render();
  }
}

function togglePin(id) {
  notes = notes.map(note =>
    note.id === id
      ? { ...note, pinned: !note.pinned }
      : note
  );

  persist();
  render();
}

function render() {
  const term = $("searchBox").value.toLowerCase().trim();
  const category = $("filterCategory").value;

  const shown = notes
    .filter(note =>
      category === "All" || note.category === category
    )
    .filter(note =>
      (note.title + " " + note.content)
        .toLowerCase()
        .includes(term)
    )
    .sort((a, b) =>
      Number(b.pinned) - Number(a.pinned)
    );

  $("stats").textContent =
    `Showing ${shown.length} of ${notes.length} notes`;

  $("totalCount").textContent = notes.length;
  $("pinnedCount").textContent =
    notes.filter(note => note.pinned).length;

  $("categoryCount").textContent =
    new Set(notes.map(note => note.category)).size;

  if (shown.length === 0) {
    $("notesGrid").innerHTML = `
      <div class="empty">
        <div style="font-size:35px; margin-bottom:10px;">📝</div>
        <h3>No notes found</h3>
        <p>Create a new note or try a different search.</p>
      </div>
    `;
    return;
  }

  $("notesGrid").innerHTML = shown.map(note => `
    <article class="note" style="background:${escapeHtml(note.color)}">
      <h3>
        ${note.pinned ? "📌 " : ""}
        ${escapeHtml(note.title)}
      </h3>

      <span class="tag">${escapeHtml(note.category)}</span>

      <p>${escapeHtml(note.content)}</p>

      <div class="meta">
        Updated: ${escapeHtml(note.updated)}
      </div>

      <div class="actions">
        <button type="button" data-action="pin" data-id="${note.id}">
          ${note.pinned ? "Unpin" : "📌 Pin"}
        </button>
        <button type="button" data-action="edit" data-id="${note.id}">
          ✎ Edit
        </button>
        <button type="button" data-action="delete" data-id="${note.id}">
          Delete
        </button>
      </div>
    </article>
  `).join("");
}

function toggleTheme() {
  const dark = document.body.classList.toggle("dark");

  $("themeBtn").textContent =
    dark ? "☀ Light Mode" : "☾ Dark Mode";

  localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
}

// Button events
$("saveBtn").addEventListener("click", saveNote);
$("cancelBtn").addEventListener("click", resetEditor);
$("themeBtn").addEventListener("click", toggleTheme);

// Search and category filter
$("searchBox").addEventListener("input", render);
$("filterCategory").addEventListener("change", render);

// Note card actions
$("notesGrid").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "pin") togglePin(id);
  if (action === "edit") editNote(id);
  if (action === "delete") deleteNote(id);
});

// Load saved theme
if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark");
  $("themeBtn").textContent = "☀ Light Mode";
}

render();
