import { useState, useRef, useLayoutEffect } from "react";
import {
  Link,
  NavLink,
  Routes,
  Route,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router";
import {
  NotebookPen,
  Moon,
  Sun,
  Layers,
  Plus,
  Database,
  Search,
  Tags,
  ChevronDown,
  Mountain,
  BookOpen,
  FileText,
  Lightbulb,
  CookingPot,
  CodeXml,
  ArrowUpRight,
  ArrowLeft,
  Pencil,
  Trash2,
  Download,
  RotateCcw,
  CalendarDays,
} from "lucide-react";
import { fields, readFile, type Note } from "./schema";
import { load, save, examples, serialize, failure } from "./storage";
import { Markdown } from "./Markdown";
type Props = { notes: Note[]; commit: (notes: Note[]) => boolean };
const path = (n: Note) => "/notes/" + n.id;
const date = (n: Note) =>
  new Date(n.updatedAt)
    .toLocaleDateString("ru", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    .replace(" г.", "");
const missing = (
  <>
    <h1>Не найдено</h1>
    <Link to="/">К заметкам</Link>
  </>
);
const themeKey = "notelab:theme";
function initialTheme() {
  try {
    const stored = localStorage.getItem(themeKey);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // Системная тема доступна и без хранилища.
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function ThemeButton() {
  const [theme, setTheme] = useState(initialTheme);
  useLayoutEffect(() => {
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  const dark = theme === "dark";
  const label = dark ? "Включить светлую тему" : "Включить тёмную тему";
  function toggle() {
    const next = dark ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      // При недоступном хранилище выбор действует до перезагрузки.
    }
  }
  return (
    <button
      className="theme light"
      title={label}
      aria-label={label}
      onClick={toggle}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}

export default function App() {
  const [book, setBook] = useState(load);
  const [error, setError] = useState("");
  function commit(notes: Note[]) {
    try {
      save(notes);
    } catch {
      setError(failure);
      return false;
    }
    setBook({ notes, error: "" });
    setError("");
    return true;
  }
  const props = { notes: book.notes, commit };
  const warning = book.error && (
    <p role="alert">
      {book.error}{" "}
      <Link to="/data">Восстановить примеры или импортировать JSON</Link>
    </p>
  );
  return (
    <>
      <header>
        <nav>
          <Link className="brand" to="/">
            <i>
              <NotebookPen />
            </i>
            NoteLab
          </Link>
          <NavLink end to="/">
            <Layers />
            Заметки
          </NavLink>
          <NavLink to="/notes/new">
            <Plus />
            Создать
          </NavLink>
          <NavLink to="/data">
            <Database />
            Данные
          </NavLink>
          <ThemeButton />
        </nav>
      </header>
      <main>
        {warning}
        {error && <p role="alert">{error}</p>}
        <Routes>
          <Route path="/" element={<List notes={book.notes} />} />
          <Route
            path="/notes/new"
            element={
              book.error && book.error !== failure ? (
                <h1>Данные недоступны</h1>
              ) : (
                <Editor key="new" {...props} />
              )
            }
          />
          <Route path="/notes/:id" element={<Detail {...props} />} />
          <Route path="/notes/:id/edit" element={<Detail edit {...props} />} />
          <Route path="/data" element={<Data {...props} />} />
          <Route path="*" element={missing} />
        </Routes>
      </main>
    </>
  );
}
function Labels({ note }: { note: Note }) {
  return (
    <div className="tags">
      {note.tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>
  );
}
const icons = [Mountain, BookOpen, FileText, Lightbulb, CookingPot, CodeXml];
function List({ notes }: { notes: Note[] }) {
  const [params, set] = useSearchParams();
  const q = params.get("q") || "",
    tag = params.get("tag") || "";
  function change(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    set(next, { replace: true });
  }
  const options = [
    ...new Set(notes.flatMap((n) => n.tags).concat(tag ? [tag] : [])),
  ].sort((a, b) => a.localeCompare(b, "ru"));
  const shown = notes
    .filter(
      (n) =>
        (!tag || n.tags.includes(tag)) &&
        [n.title, n.body].some((s) =>
          s.toLowerCase().includes(q.trim().toLowerCase()),
        ),
    )
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return (
    <>
      <div className="row hero">
        <h1>
          Мои заметки <small>{shown.length}</small>
        </h1>
        <Link className="button" to="/notes/new">
          <Plus />
          Новая заметка
        </Link>
      </div>
      <div className="filters">
        <label>
          <Search />
          <input
            type="search"
            aria-label="Поиск"
            value={q}
            placeholder="Поиск по заметкам…"
            onChange={(e) => change("q", e.target.value)}
          />
        </label>
        <label>
          <Tags />
          <select
            aria-label="Тег"
            value={tag}
            onChange={(e) => change("tag", e.target.value)}
          >
            <option value="">Все теги</option>
            {options.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <ChevronDown />
        </label>
        {(q || tag) && (
          <button className="light" onClick={() => set({})}>
            Сбросить
          </button>
        )}
      </div>
      <div className="grid">
        {shown.map((n) => {
          const index = examples.findIndex((x) => x.id === n.id);
          const Icon = icons[index] || FileText;
          return (
            <Link to={path(n)} className="card" key={n.id}>
              <div className="row">
                <i className={"tone" + index}>
                  <Icon />
                </i>
                <ArrowUpRight />
              </div>
              <h2>{n.title}</h2>
              <p>{n.body.split("\n")[0]}</p>
              <Labels note={n} />
              <time>
                <CalendarDays />
                {date(n)}
              </time>
            </Link>
          );
        })}
      </div>
      {!shown.length && (
        <p>{q || tag ? "Ничего не найдено" : "Пока нет заметок"}</p>
      )}
    </>
  );
}
function Detail(props: Props & { edit?: boolean }) {
  const { id } = useParams(),
    go = useNavigate();
  const note = props.notes.find((n) => n.id === id);
  if (!note) return missing;
  if (props.edit) return <Editor key={id} note={note} {...props} />;
  return (
    <>
      <Link to="/">
        <ArrowLeft />
        Все заметки
      </Link>
      <section>
        <time>{date(note)}</time>
        <h1>{note.title}</h1>
        <Labels note={note} />
        <Markdown body={note.body} />
        <div className="actions">
          <Link className="button" to={path(note) + "/edit"}>
            <Pencil />
            Редактировать
          </Link>
          <button
            className="light"
            onClick={() => {
              if (
                confirm("Удалить заметку?") &&
                props.commit(props.notes.filter((n) => n !== note))
              )
                go("/");
            }}
          >
            <Trash2 />
            Удалить
          </button>
        </div>
      </section>
    </>
  );
}
function Editor({ notes, commit, note }: Props & { note?: Note }) {
  const go = useNavigate();
  const [title, T] = useState(note?.title || ""),
    [tags, G] = useState(note?.tags.join(", ") || ""),
    [body, B] = useState(note?.body || "");
  const [errors, E] = useState<Record<string, string>>({});
  if (!note && notes.length >= 50) return <p>Достигнут лимит в 50 заметок.</p>;
  function message(key: string) {
    return (
      <em role="alert" id={key}>
        {errors[key]}
      </em>
    );
  }
  return (
    <>
      <h1>{note ? "Редактирование" : "Новая заметка"}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const checked = fields.safeParse({
            title,
            body,
            tags: [
              ...new Set(
                tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean),
              ),
            ],
          });
          if (!checked.success) {
            E(
              Object.fromEntries(
                checked.error.issues.map((i) => [i.path[0], i.message]),
              ),
            );
            return;
          }
          E({});
          const next = {
            ...checked.data,
            id: note?.id ?? crypto.randomUUID(),
            updatedAt: new Date().toISOString(),
          };
          if (
            commit(
              note
                ? notes.map((n) => (n === note ? next : n))
                : [next, ...notes],
            )
          )
            go(path(next));
        }}
      >
        <div className="columns">
          <section>
            <label>
              Заголовок
              <input
                aria-describedby="title"
                value={title}
                onChange={(e) => T(e.target.value)}
              />
            </label>
            {message("title")}
            <label>
              Теги через запятую
              <input
                aria-describedby="tags"
                value={tags}
                onChange={(e) => G(e.target.value)}
              />
            </label>
            {message("tags")}
            <label>
              Текст Markdown
              <textarea
                aria-describedby="body"
                rows={12}
                value={body}
                onChange={(e) => B(e.target.value)}
              />
            </label>
            {message("body")}
          </section>
          <section>
            <b>Предпросмотр</b>
            <h2>{title}</h2>
            <Markdown body={body} />
          </section>
        </div>
        <div className="actions">
          <button>Сохранить</button>
          <Link to={note ? path(note) : "/"}>Отмена</Link>
        </div>
      </form>
    </>
  );
}
function Data({ notes, commit }: Props) {
  const [pending, P] = useState<Note[]>(),
    [status, S] = useState("");
  const ticket = useRef(0);
  function reset() {
    ticket.current++;
    P(undefined);
    S("");
  }
  function replace(data: Note[]) {
    if (commit(data)) {
      reset();
      S("Сохранено заметок: " + data.length);
    }
  }
  return (
    <>
      <h1>Данные</h1>
      <p>
        Записи хранятся только в текущем браузере. JSON содержит открытый текст.
      </p>
      <section>
        <h2>Экспорт всех заметок ({notes.length})</h2>
        <button
          onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([serialize(notes)], { type: "application/json" }),
            );
            a.download = "notelab.json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 10000);
          }}
        >
          <Download />
          Скачать JSON
        </button>
      </section>
      <section>
        <label>
          Импорт JSON до 5 МиБ
          <input
            type="file"
            accept=".json,application/json"
            aria-describedby="status"
            onChange={async (e) => {
              reset();
              const file = e.target.files?.[0],
                id = ticket.current;
              e.target.value = "";
              if (!file) return;
              try {
                const incoming = await readFile(file);
                if (id === ticket.current) P(incoming);
              } catch (err) {
                if (id === ticket.current)
                  S(err instanceof Error ? err.message : "Ошибка чтения");
              }
            }}
          />
        </label>
        {pending && (
          <>
            <p>
              Сейчас: {notes.length}. После замены: {pending.length}.
            </p>
            <div className="actions">
              <button onClick={() => replace(pending)}>
                Заменить все заметки
              </button>
              <button className="light" onClick={reset}>
                Отмена
              </button>
            </div>
          </>
        )}
        <p role="status" id="status">
          {status}
        </p>
      </section>
      <section>
        <button
          className="light"
          onClick={() => {
            if (confirm("Заменить все записи шестью примерами?"))
              replace(examples);
          }}
        >
          <RotateCcw />
          Восстановить примеры
        </button>
      </section>
    </>
  );
}
