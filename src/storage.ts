import { parse, type Note } from "./schema";
export const key = "notelab:v1";
export const serialize = (notes: Note[]) =>
  JSON.stringify({ version: 1, notes }, null, 2);
export function save(notes: Note[]) {
  localStorage.setItem(key, serialize(notes));
}
export const failure =
  "Изменения не сохранены. Проверьте доступ к хранилищу и свободное место.";
export function load() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return { notes: parse(raw), error: "" };
    try {
      save(examples);
    } catch {
      return { notes: examples, error: failure };
    }
    return { notes: examples, error: "" };
  } catch (e) {
    return {
      notes: [],
      error:
        "Не удалось прочитать заметки. " +
        (e instanceof Error ? e.message : ""),
    };
  }
}
export const examples: Note[] = (
  [
    [
      "Маршрут по Алтаю",
      "Три дня в горах. Что посмотреть по пути к Телецкому озеру и где остановиться на ночлег.\n\n## В рюкзак\n- Карта\n- Термос\n- Дождевик",
      ["Путешествия", "Планы"],
    ],
    [
      "Книги на осень",
      "Подборка для длинных вечеров с чаем. Начну с коротких рассказов.\n\n- Тихая бухта\n- Сад на крыше",
      ["Книги"],
    ],
    [
      "Шпаргалка по Markdown",
      "Основные команды для быстрого оформления заметок.\n\n**Жирный** и *курсив*.\n\n[Справочник](https://commonmark.org/help/)",
      ["Учёба", "Markdown"],
    ],
    [
      "Идеи для проекта",
      "Собрать коллекцию городских звуков и сделать интерактивную карту любимых мест.",
      ["Идеи", "Планы"],
    ],
    [
      "Банановый хлеб",
      "Простой рецепт для воскресного завтрака. Чем спелее бананы, тем лучше.\n\n- 2 банана\n- 2 яйца\n- 180 г муки\n\nСмешать и выпекать 45 минут при 180 °C.",
      ["Рецепты"],
    ],
    [
      "Заметки по JavaScript",
      "Как убрать дубликаты из массива с помощью Set.\n\n~~~js\nconst unique = [...new Set(items)]\n~~~",
      ["Учёба", "Код"],
    ],
  ] as [string, string, string[]][]
).map(([title, body, tags], i) => ({
  title,
  body,
  tags,
  id: "b416a094-58d6-40e6-89cd-00000000000" + (i + 1),
  updatedAt: "2026-09-" + (18 - i) + "T10:00:00.000Z",
}));
