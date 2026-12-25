// Учебный пример ограничения шаблона. Функция не вызывается.
type DemoNote = { title: string; body: string };

export function reportSaveFailure(note: DemoNote) {
  const text = note.body;
  console.error("Ошибка сохранения", text);
}
