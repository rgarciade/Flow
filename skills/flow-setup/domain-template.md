# Domain docs

How the flow skills use this repo's own language and decisions. Adapted from mattpocock/skills (MIT).

- **Layout**: `<single-context: one GLOSSARY.md and docs/adr/ at the root | multi-context: GLOSSARY-MAP.md at the root points to one GLOSSARY.md per context, each with its own docs/adr/>`
- **Glossary**: `<GLOSSARY.md>`
- **Decisions (ADRs)**: `<docs/adr/>`, written in `<language>`

## Before exploring the code

Read the glossary, and the ADRs that touch the area you will work in. If they don't exist, go on without mentioning it: `flow-work` proposes ADRs when a task takes a decision worth one.

## While working

- **Use the glossary's words** in tasks, tests and code, not the synonyms it avoids. A concept it does not have is a signal: either the project does not say it that way, or there is a gap to point out.
- **Never contradict an ADR in silence.** Say it: _contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
