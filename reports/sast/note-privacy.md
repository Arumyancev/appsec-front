# Проверка правила note-privacy

Учебное правило Semgrep отслеживает передачу полей note.body и note.title в методы console. Используется режим taint.

| Файл | Ожидалось | Получено |
| --- | ---: | ---: |
| rules/semgrep/note-privacy.ts | 2 | 2 |
| fixtures/semgrep/indirect.ts | 1 | 1 |
| fixtures/semgrep/fixed.ts | 0 | 0 |
| src/ | 0 | 0 |

Обе группы автоматических тестов правил Semgrep прошли. В учебных примерах правило обнаружило прямую передачу и передачу через переменную. При проверке пяти файлов приложения совпадений не было.

## Ограничения

Источники заданы через имя note и его поля. Другие имена, структуры и способы вывода могут остаться незамеченными. Совпадение требует проверки контекста. Результат не доказывает отсутствие утечек.

Проверка fixtures/semgrep/renamed.ts дала 0 находок: поле draft.body выводится в консоль, но правило отслеживает note.body. Это ограничение покрытия учебного правила.

## Повторная проверка

```bash
semgrep scan --config rules/semgrep/note-privacy.yml rules/semgrep/note-privacy.ts fixtures/semgrep/
semgrep scan --config rules/semgrep/note-privacy.yml src/
semgrep --test rules/semgrep/
```
