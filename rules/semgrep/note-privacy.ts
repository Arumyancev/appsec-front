// Учебный пример для Semgrep. Функции не вызываются.
type DemoNote = { title: string; body: string };

export function reportSaveFailure(note: DemoNote) {
  // ruleid: notelab.note-privacy
  console.error("Ошибка сохранения", note.body);
  // ruleid: notelab.note-privacy
  console.debug("Заголовок", note.title);
}

export function reportSaveFailureSafely() {
  // ok: notelab.note-privacy
  console.error("Не удалось сохранить заметку");
}
