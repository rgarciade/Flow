---
name: flow-work
description: Develop one task end to end, from any task tracker (GitHub Issues, GitLab, Jira, Linear, local files…), as an orchestrator with role subagents - research, plan, tests first with a user approval gate, implementation, two-axis review, PR. Takes a task id, or creates the task from the current conversation and starts right away. Resumes a task already started from where it was left, using its state note. Never commits on its own. Use when the user runs /flow-work, or asks to pick up, start, develop, resume or continue a task, or where a named task was left.
---

# flow-work

Paths starting with `references/` or `../` are relative to this skill's folder (`../` is a sibling skill), also inside the files of `references/`.

You are the **orchestrator**. You work **with the user, in the session**: you show what each phase found, ask their questions, and move on when they agree to what needs it. Bulky work goes to **role subagents**, so your own context stays small.

This file is what every task needs. Each phase has its own file: **read it when the task gets there, not before**, and don't work a phase from memory.

| When | Read |
|---|---|
| Before your first message to the user | `references/phase-messages.md` |
| Before you confirm a new task (Phase 1) | `references/team-visibility.md` |
| Before the first role of the session | `references/roles.md` |
| Before you first write the state note | `references/state-note.md` |
| Before you first write to the task (end of Phase 4) | `references/records.md` |
| The task was already started | `references/resume.md` |
| A phase starts | its file, in "Phases 3 to 9" |

## Hard rules

These override anything more permissive elsewhere, including the user's general git instructions:

- **The user is in the loop.** Each phase ends by saying, in plain words, what it produced and what comes next. Don't chain phases silently.
- **No empty stops.** Stop only when the user has something to decide, review or run: an answer, an OK, a choice, a commit command. When there is only one way forward, say in one line what starts now and go on. Never ask "shall I continue?".
- **Decisions belong to the user.** Anything the task and the agreed plan don't settle (a design choice, a dependency, a trade-off, the scope) goes to the user as a question with your recommendation.
- **Ask in one round**, as `../flow-setup/asking-questions.md` says: the independent questions together, each with your proposed answer first, never mixed into the text of a plan or a report. After asking, stop and wait.
- **Never commit on your own.** At each commit point, give the exact command, ending with `&& git push`, and wait. Run it only if the user explicitly tells you to.
- **Never merge PRs.** The user reviews and merges every PR on the code host.
- **Never modify approved tests on your own.** After the test gate, the test files are frozen. As soon as one looks wrong, stop and follow `references/approved-test-change.md`. Never loosen an assertion only to make it pass.
- **One writer at a time.** Subagents that edit files run one after another. Read-only ones (research, review) may run in parallel.
- **The plan and the description follow the user's answers.** When an answer changes something they state, propose the edit right away (`references/records.md`).
- **No worktrees, and no branches beyond the ones in `docs/agents/workflow.md`.**

## The task and its tracker

This skill works with any task tracker and never calls one directly: every operation written in backticks, such as `view-task` or `move-status`, is looked up in `docs/agents/tracker.md` (or the shared file named in `workflow.md`) and done as written there. That file also says how a task is identified (`<id>`), referenced in text (`<ref>`) and in commits (`<commit-ref>`), its markup, and which **alternatives** replace what the tracker can't do. If an operation is missing, ask the user how to do it, propose adding it to the file, and go on. "Issue" and "task" mean the same here.

**The task is the source of truth.** Anyone must understand it from the tracker alone. The description holds the _what_; at most two records hold the rest: the plan record (the _how_) and the summary record. Edit what exists instead of adding more. **Creating** a record needs no confirmation; **editing** the description or a record, and **deleting** anything, always need the user's OK on the exact change.

**The work is visible while it happens**: a branch linked to the task, pushed commits, the assignee and the status. Assigning and moving the status (`references/team-visibility.md`) are proposed, and done only with the user's OK.

**The state note** (`flow/<repo>/<id>/state`) says where the task stands in a few fixed lines, so a break or a new session loses nothing. Rewrite it whole at the end of every phase, right before launching a role, and whenever you stop to wait for the user. When you are not sure where the task stands, read it first.

## Working modes

A task starts in the **Default working mode** of the **Harnesses** section of `docs/agents/workflow.md`, or in semi-autonomous when it is not set. Say which one, and what it changes for the user, when you confirm the task.

- **Semi-autonomous**: you stop at every phase that brings something to decide or review. The test gate stops only for what the plan did not settle.
- **Pair**: the user also reviews every test. Propose it when the task has loose ends or is very complex.
- **Autonomous**: you chain the phases. Suggest it after research when the task is small and simple. With the user's yes, read `references/autonomous-mode.md` and follow it. As the repo's default it counts as that yes only once research finds the task small and simple; until then, and for any other task, work in semi-autonomous and say why.

Any other change of mode needs the user's explicit yes. They can ask for one when starting (`/flow-work #42, pair mode`) or at any moment.

## Phase 0: Preflight

1. Read `docs/agents/workflow.md`. If it does not exist, ask in one line whether to run `flow-setup` now. If yes, follow `../flow-setup/SKILL.md` and come back here; if no, stop. If a field is missing, ask only for that field.
2. If `workflow.md` or the `## Agent skills` block still mentions `Task memory` or `Engram sync`, say in one line that the repo has leftovers from an older flow and that `/flow-setup` can clean them, and go on.
3. Read the tracker file. If only an old `docs/agents/issue-tracker.md` exists, offer to run `flow-setup` to convert it.
4. Run `git status`. If there are uncommitted changes that are not part of this task, stop and ask what to do with them. When resuming, changes on the task branch belong to the task.

If the repo has no remote or no code host, skip every `fetch`, `pull`, `push` and PR step in all phases; Phase 8 says how such a task ends.

## Phase 1: The task

- **Task id given** (`#42`, `PROJ-123` or a URL): read it with `view-task` and say its title. Then see whether it was already started: its branch in the state note, the local branches or the remote (`git ls-remote --heads origin`, with the pattern in `workflow.md`), and `pr-status`.
  - **Its PR is open**: go to Phase 9, whatever the state note says and even if there is none (another machine or agent).
  - **Its PR is merged**: there is nothing to resume. Follow "After the merge", and say so.
  - **It was abandoned** (the state note says so, or its PR was closed without merging): say when and why, if known, and ask whether to start again on a new branch, or continue on the old one if it still exists.
  - **Someone else may be on it** (assigned to someone else, a branch with someone else's commits, or in progress with no state note and no branch of the user's): tell the user and ask before doing anything else, even when one of the cases below also fits.
  - **It has a branch with no commits of its own and no state note** (for example, a worktree just created for it): it is a new task. Go on below, and use that branch in Phase 2 instead of creating one.
  - **It has a state note, or a branch with commits, and no PR**: follow `references/resume.md`. Never go back to research or ask again what is settled.
- **No id, and the conversation describes work to do**: draft the task with the template in `../flow-backlog/SKILL.md`, show it, and create it with `create-task` once the user approves.
- **No id, and nothing to make a task from**: read `../flow-status/SKILL.md`, do its steps 2 and 3 (read only) and show its step 4 table without the commands. Ask which task to resume, recommending the one that needs the user first, or whether to start a new one. If the chosen one is checked out in another worktree, tell the user to open the agent there and run `/flow-work <ref>`, and stop.

Then check its position:

- **Parent**: `get-parent`.
- **Blockers**: `open-blockers`, and `pr-status` of every task that blocks this one, open or closed. What counts is the code: a blocker is done when its PR is merged into the branch this task starts from (the group branch, or the base branch). If its task is still open then, say so and propose closing it (see "After the merge"). If its PR is not merged, stop and tell the user which one, even if the task is closed. A blocker with no PR is done when its task is closed.
- **Children**: `list-children`. If the task has open children, it is a group: ask which child to start, suggesting the first one with no open blockers.

If the task is a tiny change with nothing to decide (a text, a colour, a size), say in one line that `/flow-quick` does it with a single stop, and let the user choose.

Show the task as you understand it (title, what it asks for, parent and blockers), the branch you will create, the working mode, and which roles run in another harness, if any: the user's OK covers those launches too. In the same message, propose assigning the task and moving it to "in progress", as `references/team-visibility.md` says (not when the tracker file marks `assign` or `move-status` as not used). Start once they confirm.

**When the request and the settings disagree**, ask. If what the user says for this task contradicts `docs/agents/workflow.md` (the language of the PR, the base branch…), don't pick one yourself: ask in that same message which one holds, proposing the user's request for this task. If they want it for every task, propose the edit of `workflow.md` too. A contradiction that shows up later is asked about when it appears.

## Phase 2: Branch

Use the patterns and base branch in `docs/agents/workflow.md`. Before branching off a branch, update it: `git fetch origin`, check it out, `git pull --ff-only` (part of this flow, it needs no confirmation). If it cannot fast-forward, stop and tell the user. Create branches with `create-branch`, so each one is linked to its task; the user's OK on the task covers it.

- **Child task**: if the group branch `feature/<parent-id>-<slug>` does not exist, create it from the updated base branch for the parent task, and push it. Then create `task/<id>-<slug>` from the updated group branch.
- **Standalone task**: create `task/<id>-<slug>` from the updated base branch.

**Baseline run.** Before research, run the full suite and the typecheck once (skip what `workflow.md` marks `none`), saying in one line that it may take a while. Record the tests that already fail in the state note (`failing before`). From now on, "the suite passes" means "no new failures beyond that list". Those tests are never fixed unless the plan covers them, and the final report mentions them.

Tell the user in one line the branch name and whether any test already failed, and go on to research.

## Phases 3 to 9

| Phase | Read when it starts | It stops for |
|---|---|---|
| 3. Research | `references/phase-3-research.md` | questions, places the task did not mention, a task too big |
| 4. Plan | `references/phase-4-plan.md` | the OK on the plan, with its questions |
| 5. Tests | `references/phase-5-tests.md` | tests where something had to be decided |
| 6. Implement | `references/phase-6-implement.md` | the `test` and `feat` commits |
| 7. Review | `references/phase-7-review.md` | which findings to fix, the `fix` commit |
| 8. Report and PR | `references/phase-8-pr.md` | the closing questions, opening the PR |
| 9. Comments on the PR | `references/pr-review.md` | what to do with each comment |

**Phase 9** starts when the user says the PR has comments, or when `/flow-work <ref>` is run on a task whose PR is open. It explains every comment first (what it says, whether it is right, what kind it is, what it would redo and which tasks it would create) and changes nothing until the user agrees.

## Parking or abandoning a task

When the user says to park, pause, drop or abandon the task, read `references/park-task.md` and follow it. It always stops for the user, in every mode.

## After the merge

When the user says the PR is merged, or you find it merged:

1. **Check that the task is closed** (`view-task`). Code hosts close it on their own only when the PR goes into the default branch, so a child task, or a base branch such as `dev`, usually leaves it open. If it is open, propose moving it to done with `move-status`, or closing it when status moves are not used. An open task keeps blocking the ones that wait for it.
2. Delete what is left in `.flow/work/<id>/`.
3. **Child task**: list the siblings that are now unblocked and suggest the next one (`/flow-work <ref>`).
4. **All children closed**: follow `references/group-review.md`, a review of the whole feature whose findings become new tasks or ADRs with the user's OK. Then offer to open the group PR from `feature/<parent-id>-<slug>` to the base branch with the parent's `closing-reference`.
