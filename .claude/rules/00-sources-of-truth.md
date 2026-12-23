# Sources of truth

Project context is NOT in this file. It lives in `AGENTS.md` (already loaded
through the `@AGENTS.md` import in `CLAUDE.md`).

| File               | Covers                                                                 | When to read                         |
| ------------------ | ---------------------------------------------------------------------- | ------------------------------------ |
| `AGENTS.md`        | Product, current phase, roles, vocabulary, scope, hard constraints, UI conventions | Always loaded                 |
| `docs/PHASES.md`   | Phase 1 (broker CRM) vs Phase 2 (owner + broker), deferred scope, known gaps | Before deciding if work is in scope |
| `docs/README.md`   | Index of every doc and when to read it                                 | When unsure which doc applies        |
| `docs/SEO.md`      | Metadata, indexing policy, JSON-LD, launch checklist                   | **Before creating or editing anything under `app/`** |

Path rules in this folder load only when a matching file is open. Read the doc
they point to yourself — do not wait to stumble across it.

Rules of engagement:

- `AGENTS.md` wins on product and scope. On implementation detail, the doc in
  `docs/` wins over a rule here.
- Do not duplicate their content into other files. One source, many readers.
  `.cursor/rules/` mirrors this folder for Cursor; change both together.
- If you learn something durable about this project, propose adding it to
  `AGENTS.md` or the right `docs/*.md`, not only the conversation.
- Anything marked "open question" in `AGENTS.md` is genuinely undecided — ask,
  do not pick an answer.
