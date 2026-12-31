import { z } from "zod";
import { ru } from "zod/locales";
// Keep validation compatible with CSP without dynamic code generation.
z.config({ ...ru(), jitless: true });
export const fields = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1, "Введите заголовок")
    .max(100, "До 100 символов"),
  body: z.string().max(10000, "До 10 000 символов"),
  tags: z
    .array(
      z.string().trim().min(1, "Пустой тег").max(20, "До 20 символов в теге"),
    )
    .max(5, "До 5 тегов")
    .refine((tags) => new Set(tags).size === tags.length, "Повтор тега"),
});
const note = fields.extend({ id: z.uuid(), updatedAt: z.iso.datetime() });
export type Note = z.infer<typeof note>;
export function parse(raw: string) {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw Error("Некорректный JSON");
  }
  const result = z
    .strictObject({ version: z.literal(1), notes: z.array(note).max(50) })
    .safeParse(data);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw Error(
      [issue.path.join("."), issue.message].filter(Boolean).join(": "),
    );
  }
  const ids = new Set<string>();
  result.data.notes.forEach(({ id }, i) => {
    if (ids.has(id.toLowerCase()))
      throw Error("notes[" + i + "].id: повтор UUID");
    ids.add(id.toLowerCase());
  });
  return result.data.notes;
}
export async function readFile(file: File) {
  if (file.size > 5 * 1024 * 1024) throw Error("Размер файла превышает 5 МиБ");
  return parse(await file.text());
}
