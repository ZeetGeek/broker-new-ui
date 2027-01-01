# Docs index

Start with `AGENTS.md` at the repo root. It holds the product, the current
phase, and the hard constraints. This folder holds the detail.

## Product and scope

| Doc                                                                            | What it covers                                                                                   |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `PHASES.md`                                                                    | Phase 1 (broker CRM) vs Phase 2 (owner + broker), deferred scope, known gaps for a global launch |
| `APP-OVERVIEW.md`                                                              | Plain-language tour of the product and how this repo is laid out                                 |
| `BROKER_ONLY_DEPLOYMENT.md`                                                    | Release checks for a Phase 1 (broker-only) build                                                 |
| `TASKS.md`                                                                     | How the Tasks feature behaves (dates, recurrence, views)                                         |
| `TEST-LAB.md`                                                                  | The dev-only Test lab panel and sample data modes                                                |
| `property-form-backend-followups.md`, `property-lifecycle-backend-contract.md` | Open items agreed with the backend repo                                                          |

## Marketing and growth

| Doc                     | What it covers                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `marketing/ROADMAP.md`  | Step-by-step marketing and SEO task list. Work from here; tick each task with proof when done       |
| `marketing/STRATEGY.md` | The why behind the roadmap: audit, positioning, Follow Up Boss analysis, SEO, social, can and can't |

## Engineering rules

| Doc              | Read before…                                                         |
| ---------------- | -------------------------------------------------------------------- |
| `STRUCTURE.md`   | Creating any file or folder                                          |
| `NAMING.md`      | Naming files, ids, types, API fields                                 |
| `REUSE.md`       | Choosing tokens vs utilities vs shared components                    |
| `PERFORMANCE.md` | Fetching, caching, lists, images, `"use client"`                     |
| `SEO.md`         | Anything under `app/`: metadata, indexing, JSON-LD, launch checklist |

## Design and UI

| Doc                     | Read before…                                                   |
| ----------------------- | -------------------------------------------------------------- |
| `DESIGN.md`             | Colour, type, spacing, layout, components, filters, formatting |
| `DESIGN-SYSTEM-SYNC.md` | Adding or changing tokens, fonts, shadows                      |
| `MOTION.md`             | Animation, hover, tap, focus                                   |
| `MESSAGES.md`           | Errors, validation, success copy, jargon                       |
| `EMPTY_STATES.md`       | Empty views                                                    |
| `LOADING.md`            | Skeletons, spinners, pending buttons                           |
| `SHORTCUTS.md`          | Keyboard shortcuts                                             |
| `surfaces/`             | Specs for individual surfaces (e.g. notification panel)        |
| `workflows/`            | Flowcharts of multi-step broker actions                        |

## Working files (not rules)

| Folder         | What it is                                                                             |
| -------------- | -------------------------------------------------------------------------------------- |
| `superpowers/` | Specs and plans written during past feature work. Useful history; not authoritative    |
| `archive/`     | Finished audits, QA reports, and superseded plans. Do not follow them as current rules |

## How AI tools load these rules

`AGENTS.md` is the one source of truth. Each tool gets a thin adapter that
points back to it — never a second copy of the rules.

| Tool                                | Reads                                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| Codex, Cursor, Copilot, most others | `AGENTS.md` directly                                                         |
| Claude Code                         | `CLAUDE.md` (imports `AGENTS.md`) + `.claude/rules/*.md` (load by file path) |
| Gemini CLI                          | `GEMINI.md` (imports `AGENTS.md`)                                            |
| Cursor                              | Also `.cursor/rules/*.mdc` (same content as `.claude/rules/`, Cursor format) |

Path rules in `.claude/rules/` and `.cursor/rules/` are short reminders that
point to a doc here. When you change a rule, change both copies and the doc.

Skills are installed per tool by their installers and are **not hand-edited**:
`.claude/skills/` (Claude Code), `.agents/skills/` (Codex and others),
`.cursor/skills/` (Cursor). `skills-lock.json` pins some of them. Versions can
differ between tools; update them with the installer, not by copying files.

## Keeping docs healthy

- One fact, one home. Link to it instead of repeating it.
- Product or scope change → `AGENTS.md` (and `PHASES.md` if it is about phases).
- Finished audit or superseded plan → move it to `archive/`.
- Never describe the target as if it were current code. Call gaps "known gaps".
