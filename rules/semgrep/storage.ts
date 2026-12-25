// Только для semgrep --test. Этот файл не входит в приложение.
const themeKey = "notelab:theme";
const key = "notelab:v1";

export function save(notes: string[]) {
  // ok: notelab.centralize-storage-writes
  localStorage.setItem(key, JSON.stringify(notes));
}

// ok: notelab.centralize-storage-writes
localStorage.setItem(themeKey, "dark");

// ruleid: notelab.centralize-storage-writes
localStorage.setItem(key, "[]");

// ruleid: notelab.centralize-storage-writes
window.localStorage.setItem("notelab:v1", "[]");
