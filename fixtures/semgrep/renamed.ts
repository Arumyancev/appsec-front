// Учебный пример: другое имя переменной для той же заметки.
type Draft = { title: string; body: string };

export function reportFailure(draft: Draft) {
  console.error("Ошибка сохранения", draft.body);
}
