# Migrations

What an update of flow changes in a project's structure, newest first. Read by `install.sh` (it prints the sections newer than the installed version before copying) and by `flow-setup` (step "Migrate"). It ships inside the skill because project installs copy only `skills/`, never `CHANGELOG.md`. A version with no structural impact has no section.

Every cleanup item is found by a detector that clears once the item is handled, so no version bookkeeping is needed: if the detector finds nothing, there is nothing to offer. Nothing is deleted without the user's explicit OK.

## 0.19.0

**Update does**: adds the `flow-quick` skill, for small changes, and `flow-before-after`. From now on, `flow-work` puts a before/after of every screen or API change in its pull request, without asking. The first time, it writes `docs/agents/before-after.mjs`. Running `/flow-work <ref>` on a task with an open PR now answers any comment on it, not only requested changes.

**Stays in your repo, unused**: `setup-matt-pocock-skills`, in `.agents/skills/` and `.claude/skills/`. `flow-setup` has its own template now.

**`flow-setup` can clean it.** Detector: `.agents/skills/setup-matt-pocock-skills/.flow-version` exists (flow installed that copy). Offer to delete that folder and its link in `.claude/skills/`. With a symlinked install, the link in the profile's skills folder points nowhere: say which one, so the user can remove it.

**To turn it off**: `- **Before/after in PRs**: off` in `docs/agents/workflow.md`.

## 0.18.0

**Update does**: replaces the skill folders under `.agents/skills/` and `.claude/skills/`. It touches nothing else in the repo.

**Stays in your repo, unused**: the `Task memory` and `Engram sync` settings, `.flow/memory/`, and `.engram/`. flow no longer reads or writes them, and never deletes `.engram/`: closing a task now leaves only a four-line pointer to the PR.

**flow-setup offers to**:

- Remove the `## Engram sync` and `## Task memory` sections (their `Engram sync:` and `Task memory:` lines) from `docs/agents/workflow.md`. Detector: those headings or lines. Show: the lines found. Apply: delete those sections only.
- Update the `## Agent skills` block in `AGENTS.md` or `CLAUDE.md` when its Workflow line still mentions "Engram sync" or "task memory" (the existing update-in-place rule of `flow-setup`). Detector: those words in the block. Show: the line. Apply: replace it with the current text.
- Not a detector: `.flow/memory/*.md`, the old closed notes. Only in a run where one of the detectors above fired, also tell how many there are and that they are no longer read, and offer to delete them or keep them. Delete only after an explicit OK. If the user keeps them, nothing is recorded and nothing asks again.
