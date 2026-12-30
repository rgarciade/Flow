# Phase 3: Research (fast)

Read from `SKILL.md` when the task reaches this phase. Its hard rules still hold.

Brief a research subagent to read the issue, the parent issue's "Architecture notes" for a child task, the glossary and ADRs from `docs/agents/domain.md`, and the code and tests the task touches (the why of earlier work lives in comments and ADRs there). When **Code map** in `docs/agents/workflow.md` is not `none`, it first queries the map to locate the zones the task touches: what the map returns is a lead to verify against the code, never a fact. `flow-work` never installs the map and never commits it (its output folder must be git-ignored); if it is missing or stale, say so in one line and read the code instead. For `graphify`, found in third-party sources (check its README): output in `graphify-out/`, `graphify update .` refreshes it, and `graphify query "<question>" --graph graphify-out/graph.json` queries it. The brief also lists the tests that failed before the task (`failing before`), so the research does not blame them on the change. It checks the issue's "Preliminary notes" (libraries, connectors, APIs) against the code and the dependencies as they are today, and flags anything that no longer holds. It saves under `flow/<repo>/<id>/research` and returns:

- What exists today that the task builds on (as `path:line` links).
- An **impact map**: for each operation the task hooks into or changes (saving a record, assigning an item, sending an event, a function every caller must go through), every place in the code where that operation happens, found by searching the code for the operation itself, not taken from the issue's list. Each entry has its `path:line` and says whether the task covers it. A place the issue does not mention is an open question, never silently out of scope.
- Every claim that narrows the scope ("X needs no change because…") with its evidence: the search it ran and what it found.
- Open questions about the task itself.
- A **size verdict**: does it fit one working session as one vertical slice? If not, a proposed split into smaller vertical slices.

Before showing the research, **verify every scope-narrowing claim yourself** with one direct search. A wrong "this needs no change" spreads: it goes into the out-of-scope list, the plan writes no test for it, and the spec review checks the code against that list and approves the gap.

Then show it as a phase message: what the task builds on, the places it touches that the task did not mention, and whether it fits in one session.

- **Something to decide** (an open question, a place not covered, a proposal of mode or model): ask it and wait. The answers go into the plan brief.
- **Nothing to decide**: say so in the same message and go on to the plan, without waiting. The user can still comment, and the plan always stops for their OK.

If the task is small and simple, you may suggest autonomous mode. If it has loose ends or is very complex, propose pair mode and, if needed, the deep profile (`references/roles.md`).

**If the task is too big**, stop and offer the user, as one question:

- **(a) Keep this task small**: trim it to the first slice and create the rest as new issues for later. If this task has a parent, they become siblings under the same parent. If not, they are created as standalone issues that this one blocks.
- **(b) Turn it into a parent**: this task becomes the parent, the slices become its children (`create-child`) with blocking links (`add-blocker`), and the work continues on a group branch with the first child. Propose adding "Architecture notes" to its description (see `../flow-backlog/SKILL.md`), as an edit the user approves.

Create the issues by following `../to-tickets/SKILL.md` with the overrides in `../flow-backlog/SKILL.md`. For (b), look at the task branch: `create-branch` already created and linked it on the remote, so renaming it locally would leave a stale linked branch there. If it has no commits of its own, create the group branch `feature/<id>-<slug>` with `create-branch` for the parent task from the updated base branch, push it, switch to it, and propose deleting the old task branch locally and on the remote, with the exact commands (for example `git branch -d <old>` and `git push origin --delete <old>`), which run only with the user's OK. If it has commits, ask the user how to proceed. Then continue with the chosen task.
