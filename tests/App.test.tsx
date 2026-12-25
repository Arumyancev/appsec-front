import { afterEach, it, expect, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { Markdown } from "../src/Markdown";
import { examples, key, load, save, serialize, failure } from "../src/storage";
import { parse, readFile } from "../src/schema";
import valid from "../fixtures/valid.json";
import duplicate from "../fixtures/duplicate.json";
import invalid from "../fixtures/invalid.json";
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
function start(path = "/") {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return userEvent.setup();
}
it("combines filters and resets", async () => {
  const u = start("/?tag=Учёба&q=МАССИВА");
  expect(document.querySelectorAll(".card")).toHaveLength(1);
  await u.click(screen.getByText("Сбросить"));
  expect(document.querySelectorAll(".card")).toHaveLength(6);
});
it("validates edit and preserves id", async () => {
  const u = start("/notes/" + examples[0].id + "/edit");
  const input = screen.getByLabelText("Заголовок");
  await u.clear(input);
  await u.click(screen.getByText("Сохранить"));
  screen.getByText("Введите заголовок");
  await u.type(input, "Алтай");
  await u.click(screen.getByText("Сохранить"));
  expect(load().notes[0]).toMatchObject({ title: "Алтай", id: examples[0].id });
});
it("limits Markdown elements and protocols", () => {
  const { container } = render(
    <Markdown
      body={
        "<button>test</button>\n\n[да](https://example.org) [нет](http://example.org) ![картинка](https://example.org/p)"
      }
    />,
  );
  expect(container.querySelector("button,img")).toBeNull();
  expect(screen.getByRole("link").getAttribute("href")).toBe(
    "https://example.org/",
  );
  expect(container.textContent).toContain("нет");
});
it("requires explicit replacement and roundtrips data", async () => {
  const u = start("/data");
  function choose(data: unknown) {
    const file = new File([JSON.stringify(data)], "test.json");
    file.text = async () => JSON.stringify(data);
    fireEvent.change(screen.getByLabelText(/Импорт/), {
      target: { files: [file] },
    });
  }
  for (const bad of [duplicate, invalid]) {
    choose(bad);
    await screen.findByText(/notes/);
    expect(load().notes).toEqual(examples);
  }
  choose(valid);
  await u.click(await screen.findByText("Отмена"));
  expect(load().notes).toEqual(examples);
  choose(valid);
  await u.click(await screen.findByText("Заменить все заметки"));
  expect(JSON.parse(serialize(load().notes))).toEqual(valid);
});
it("checks size before reading", async () => {
  const file = new File([], "large.json");
  Object.defineProperty(file, "size", { value: 5242881 });
  file.text = vi.fn();
  await expect(readFile(file)).rejects.toThrow(/5 МиБ/);
  expect(file.text).not.toHaveBeenCalled();
  expect(load().notes).toEqual(examples);
});
it.each([
  invalid,
  duplicate,
  { ...valid, extra: true },
  { ...valid, version: 2 },
  { version: 1, notes: [{ ...examples[0], extra: 1 }] },
])("rejects malformed notebooks", (value) => {
  expect(() => parse(JSON.stringify(value))).toThrow();
});
it("preserves empty and corrupt storage", () => {
  save([]);
  expect(load().notes).toEqual([]);
  localStorage.setItem(key, "?");
  expect(load().error).toBeTruthy();
  expect(localStorage.getItem(key)).toBe("?");
});
it("keeps draft on write failure", async () => {
  const u = start("/notes/new");
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw Error();
  });
  await u.type(screen.getByLabelText("Заголовок"), "Черновик");
  await u.click(screen.getByText("Сохранить"));
  screen.getByText(failure);
  screen.getByDisplayValue("Черновик");
  expect(load().notes).toHaveLength(6);
});
it("switches theme and restores the preference", async () => {
  const u = start();
  const root = document.documentElement;
  await u.click(screen.getByRole("button", { name: "Включить тёмную тему" }));
  expect(root.style.colorScheme).toBe("dark");
  cleanup();
  start("/data");
  await u.click(screen.getByRole("button", { name: "Включить светлую тему" }));
  expect(root.style.colorScheme).toBe("light");
});
