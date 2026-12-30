# Flows

`flow` is **Issue-Driven Development**: every piece of work starts from a task in your tracker (GitHub Issues, Jira, Linear… see [setup](setup.md#task-trackers)) and stays tied to it, from the branch name to the pull request. This page shows how the pieces fit together. The skills themselves are the source of truth: [flow-setup](../skills/flow-setup/SKILL.md), [flow-backlog](../skills/flow-backlog/SKILL.md), [flow-work](../skills/flow-work/SKILL.md), the read-only [flow-status](../skills/flow-status/SKILL.md), and [flow-before-after](../skills/flow-before-after/SKILL.md), which `flow-work` runs before opening a pull request. For tiny changes there is a short path that needs no task, [flow-quick](../skills/flow-quick/SKILL.md).

## Overview

<p align="center"><img src="diagrams/overview.svg" alt="How flow works: set up once, plan tasks, build one task, review and merge, then the next task" width="900"></p>

- `flow-setup` runs once per repo and writes `docs/agents/*.md`: what flow remembers about your project.
- `flow-backlog` turns ideas into tasks in your tracker and never writes code.
- `flow-work` takes one issue to a pull request.
- `flow-quick` makes a tiny change with one stop: no plan, no subagents, no task needed.
- Both `flow-backlog` and `flow-work` read `docs/agents/*.md`, and offer to run `flow-setup` when `workflow.md` is missing.

## flow-work phases

<p align="center"><img src="diagrams/flow-work-phases.svg" alt="flow-work phases with user gates and commit points" width="900"></p>

| Phase | Who | Output | Your part |
|---|---|---|---|
| 0. Preflight | orchestrator | Settings loaded, clean tree | Run `flow-setup` if asked |
| 1. Task | orchestrator | The issue (read or created) and its position: parent, blockers, children | Approve the draft if it was created; confirm the task and branch; OK the move to in progress |
| 2. Branch | orchestrator | `task/<id>-<slug>`, linked to the task with `create-branch` (and the group branch if needed); a baseline run of the full suite and typecheck, so tests that already fail are known (`failing before`) | Nothing, unless tests already fail: you are told in one line |
| 3. Research | research subagent | What exists, whether the issue's preliminary notes still hold, impact map (every place the change must reach), open questions, size verdict | Answer its questions, if any, or choose (a) or (b) if it is too big; with nothing to decide it goes on to the plan |
| 4. Plan | plan subagent | **The task's detail**: refined criteria, seams, scenarios, outline | Answer the questions and confirm the plan, in one round |
| 5. Tests | tests subagent | Failing tests, each for the expected reason | **Check the edge cases** (pair mode: approve every test and run the `test(<commit-ref>)` commit) |
| 6. Implement | implement subagent(s) | Code that passes the frozen tests, and the docs it listed, updated | Answer any question not settled by the plan; `test(<commit-ref>)` and `feat(<commit-ref>)` commits |
| 7. Review | 2 review subagents, then tests and fix | Standards and spec reports, a failing test for each real defect you choose, the fixes | Choose findings, `test` and `fix`/`refactor` commits |
| 8. Report and PR | orchestrator | A before/after of the screens or API responses that changed ([flow-before-after](../skills/flow-before-after/SKILL.md)), report, ADRs (`docs` commit), a base branch drift check (`git merge origin/<target>` if the target moved, never a rebase), PR and summary record | Review the code, answer the closing questions together (criteria, ADRs, PR, move to in review), OK the merge of the target if it moved, merge the PR |
| 9. PR review | the roles each comment needs | Every comment explained (what it says, whether it is right, what kind it is), then only the phases it needs again: plan, tests, code or a small fix; new tasks for what does not belong here; drafted replies ([how it works](usage.md#the-pr-got-review-comments)) | Run `/flow-work <ref>` when there are comments, from any agent; choose what to do with each one, run the commits, OK each reply before it is posted |

**You are in the loop.** Every phase ends by showing you its result. It waits for you when there is something to decide, review or run, and goes on when there is not. Anything the issue and the plan don't settle comes to you as a question with a recommendation; subagents return such questions instead of guessing.

**Parts that can't be tested.** Configuration, visual styling, documentation-only changes or infrastructure scripts may have no reasonable seam for an automated test. The plan then proposes manual verification steps (what to do, what to observe); you approve them, they go into the plan record, and Phase 6 ends by running them: the agent runs what it can and gives you the rest as a checklist. Tests remain the default.

**Tests that already fail.** Right after the branch is created, the full suite and the typecheck run once. Failing tests are recorded (`failing before`) and from then on "the suite passes" means "no new failures beyond that list". They are never fixed unless the plan covers them, and the final report and the summary mention them.

**Parking or abandoning.** Say "park" or "abandon" at any time. Parking saves the work (a WIP commit or a stash that you choose) and sets the state note to `phase: parked`; resuming goes through the usual "branch already exists" path. Abandoning proposes a comment on the task, moving or closing it, unassigning and deleting the branch, each with your OK, and closes the state note with the reason. It always stops for you, also in autonomous mode.

**Frozen tests.** After the approval, `git diff <test commit> -- <test globs>` must stay empty (until that commit exists, the tests are checked against a recorded copy in `.flow/work/<id>/approved-tests/`). If implementation shows that a test was wrong, the work stops and you decide. When you agree, only the tests subagent changes it, in its own `test(<commit-ref>): adjust …` commit that becomes the new reference, and the change is logged in the plan record (and in the description if a requirement changed). Loosening a test only to make the code pass is never accepted.

## Branches

<p align="center"><img src="diagrams/branching.svg" alt="Base branch, group branches and task branches" width="900"></p>

- **Before branching**, the base or group branch is updated with `git pull --ff-only`; if it can't fast-forward, the work stops.
- **Standalone task**: `task/<id>-<slug>` from the base branch, PR to the base branch.
- **Group of tasks** (a parent task with children): `feature/<parent-id>-<slug>` from the base branch. Each child gets `task/<id>-<slug>` from the group branch, with its PR to the group branch. When every child is merged, one PR takes the group branch to the base branch.
- A child starts only after the PRs of its blockers are merged into the group branch, so each child PR shows only its own diff.
- You review and merge every PR.

The base branch and the name patterns live in each repo's `docs/agents/workflow.md`.

## Orchestrator and subagents

<p align="center"><img src="diagrams/orchestrator.svg" alt="Orchestrator, role subagents, models and Engram" width="900"></p>

| Role | Tier | Writes |
|---|---|---|
| Orchestrator | session model | Nothing bulky: talks to you, decides, runs checks |
| research | fast | No |
| plan | strong | No |
| tests | strong | Test files only |
| implement | fast | Code, never tests |
| review-standards, review-spec | fast (in parallel) | No |
| fix | fast | Code, never tests |
| group architecture review | strong | No (before a group PR) |

- **Harnesses and models are set per repo.** The **Harnesses** section of `docs/agents/workflow.md` lists the harnesses you have (Claude Code, OpenCode, Codex… the one you are in, or others launched through an agent manager such as Orca or Herdr), each with its strong, fast and deep models and its effort, and gives each role an ordered list of harnesses. The first one available is used; when it has no quota left, `flow-work` moves to the next and tells you. That harness works in the same checkout, gets the same brief and never commits. The split is fixed by role: nothing balances usage across subscriptions on its own. Without the section every role is a subagent of the harness you are in.
- **Model profiles.** **standard** runs every task: each role uses its harness's strong or fast model. **deep** is only used when the orchestrator judges a task very complex and you agree: the strong roles then use their harness's deep model, for that task only. Where the harness cannot pick a model per subagent, subagents inherit the session model.
- **A state note per task.** The orchestrator keeps `flow/<repo>/<issue>/state` up to date: the phase, the working mode, the model profile, the approved-tests reference, what is waiting on you and the commits still pending. It reads it first when a task is resumed or its context was summarised. When the PR is opened the note is rewritten as a four-line pointer (title, date, task, PR and branch links) so a later session can find the PR, and the task's working folder is deleted. It holds no knowledge: the repo keeps only what can be verified (code, tests, ADRs with their status, tracker records), and the code and tests say what they do, and the why of a non-obvious decision lives in an ADR or, only when the code cannot say it, in a one or two line comment where it applies.
- **Notes as the shared memory.** Each subagent saves its full result under `flow/<repo>/<issue>/<phase>` and returns at most 15 lines. The orchestrator passes note keys between phases, not content, so its context stays small. Notes go to Engram when its MCP server is available, or to `.flow/work/<issue>/<phase>.md` otherwise. A role run in another harness may not have Engram: the orchestrator exports the notes it needs to `.flow/work/` first and saves its result to Engram afterwards. If a save to Engram fails, that note goes to `.flow/work/` too and you are told.
- **Harness-neutral subagents.** The orchestrator uses whatever subagent mechanism the harness offers (`Agent` in Claude Code, `Task` in OpenCode and Cursor…). Without one, it runs each phase itself with the same discipline.
- **One writer at a time.** Subagents that edit files run one after another; read-only ones may run in parallel.
- **Visible models.** Every subagent's task name starts with its model, for example `sonnet: tests #42`.
- **Workers in other harnesses.** How a role runs as a subagent in a plain terminal, as an Orca orchestration worker, or in an Orca terminal, and how the orchestrator learns it has finished: see [Orchestrating agents](orchestration.md).

## Review

Phase 7 is a two-axis review ([reference](../skills/flow-work/references/code-review.md)):

- **Standards**: does the diff follow the repo's documented rules (`CLAUDE.md`, `AGENTS.md`, `.claude/rules/*`, `CONTRIBUTING.md`…), plus a baseline of code smells that the repo's own rules can override? It also checks the code against the ADRs, the glossary and the parent's architecture notes.
- **Spec**: does it do what the task and the plan asked for, without missing parts or scope creep? It also checks that the docs the plan listed match the code, and flags docs that only repeat it.

The two reports are shown side by side and never merged, so one axis cannot hide the other.

Each real defect you choose to fix gets a failing test first, written by the tests role and committed on its own; approved tests are not changed. After the fixes, one short read-only review looks only at the fix diff: is each finding resolved, and did the fix break or touch something else? If it finds nothing, the work goes on after one line to you; if it finds something, you see it in the same table. It runs once per fix round, never in a loop.

## The issue as the source of truth

Anyone can understand a task from the tracker alone, without the agent's notes. A **record** is a comment on the task, or a file in the task folder (`.flow/tasks/<id>/`) when the tracker has no usable comments:

| Where | What | When it changes |
|---|---|---|
| Task description | The _what_: what to build, acceptance criteria, out of scope, a link to the plan record, and a `## Changes` log at the bottom (what changed and why) | Edited whenever the agreed requirements change, after you approve the edit |
| Plan record (marker `flow:plan`) | The _how_, in 10 to 15 lines: what is tested and where, scenarios, steps, and a "Changes to the plan" log | Created after planning; **edited in place**, after you approve, if implementation or review changes the plan |
| Summary record (marker `flow:summary`) | What was built, criteria met, deviations, open findings, link to the PR | Posted when the PR is opened |

- **At most two records per task** from `flow-work`. Changes edit what exists instead of adding more.
- **Creating** these records needs no confirmation; **editing** the description or a record, and **deleting** anything, always asks you first.
- Both records start with a note box saying they are implementation notes, not requirements (on GitHub, `[!NOTE]`; elsewhere, the tracker's equivalent). A marker lets `flow-work` find the same record every time.

## Code map

An optional map of the code, generated on demand and never committed. The **Code map** setting in `docs/agents/workflow.md` (`none` by default, `graphify`, `codegraph` or `other`) lets the research phase query it to find the zones a task touches. What it returns is a lead, checked against the code. `flow-work` never installs it, and its output folder must be git-ignored.

## Team visibility

Spec-driven teams only see a piece of work when its pull request arrives. Issue-driven work is visible while it happens:

| What the team sees | Where | How |
|---|---|---|
| Who is on it | Task assignee | Assigned to you when you confirm the task; `flow-work` warns you if someone else already has it |
| Which branch | The task's development or branch links | Branches are created with `create-branch` (on GitHub, `gh issue develop`), linked to the task |
| Every approved step | Commits on the linked branch | Each commit command ends with `git push` |
| How it is being built | The plan record on the task | Posted after planning, edited when the plan changes |
| Which stage | The task's status (labels, a board column, a workflow state…) | Moved to in progress, in review and done, always after your OK |

How assignment and status moves are done, if at all, is recorded per repo in `docs/agents/tracker.md`.

## Working modes

| Mode | When | You see the tests |
|---|---|---|
| **Semi-autonomous** | The default, unless the repo sets another one in `docs/agents/workflow.md` | Only edge cases the plan did not settle |
| **Pair** | Loose ends or a very complex task: proposed after research, on with your yes | Every test |
| **Autonomous** | Small, simple tasks, on with your yes | None; it stops only for what really needs you |

Every mode stops for decisions the plan doesn't settle, suspicious tests, failing checks, tasks that grow, and anything that leaves your machine. Definitions, edge cases and commit timing are in the [usage guide](usage.md#working-modes).

## Architecture and coherence

Small vertical slices are easy to review but can lose the big picture. `flow` keeps it explicit at four points, without specifying everything up front:

| When | What | Where it lands |
|---|---|---|
| Filling the backlog for a feature (`flow-backlog`) | **Architecture notes** on the parent issue: main pieces, data flow, boundaries, decisions taken and open | Parent issue description |
| Phase 4, Plan | **ADR candidates**: decisions that are hard to reverse, span modules, or were chosen between alternatives. Conflicts with existing ADRs go to you as questions | Plan note and the plan record's "Architecture decisions" |
| Phase 7, Review | The standards reviewer checks the code against the **ADRs, the glossary and the architecture notes**; a contradiction is a finding that cites the ADR | Review report |
| Phase 8, before the PR | Each candidate that held becomes an **ADR** in `docs/adr/`, after your OK, in a `docs(<commit-ref>)` commit | The repo, with the PR |
| Group PR | A **group architecture review** of the whole feature: coherence, duplication between children, missing ADRs, glossary drift. Findings become new child issues or follow-ups | Report to you before the group PR |

Most tasks produce no ADR at all: only decisions that would be expensive to undo get one. The template is in [`skills/flow-work/references/adr-template.md`](../skills/flow-work/references/adr-template.md).

## Where knowledge lives

<p align="center"><img src="diagrams/knowledge.svg" alt="Task description, plan record, summary record, ADRs and project docs, and the phases that write or check each one" width="900"></p>

Five records, each with one job, written at fixed points of `flow-work`. The orange cells are shown to you and only done after your OK. The next two sections explain the ADRs and the project docs in detail.

## Documentation

The project's own documentation (module guides, user guides, the README) is kept current task by task, not in a final catch-up phase:

| When | What |
|---|---|
| Phase 4, Plan | The plan lists the **docs to touch** (or "none"), and they appear in the plan record. Rules in the project's `AGENTS.md` or `CLAUDE.md` take precedence |
| Phase 6, Implement | With the tests green, those documents are updated or created. The docs folder is created only when a first document needs it |
| Phase 7, Review | The spec reviewer checks that the documents match what the code now does; a stale or missing one is a finding |
| Group PR | The group architecture review checks that the feature as a whole is documented, and proposes an overview if it is missing |

Each kind of record has one job:

| Record | Holds | Changes |
|---|---|---|
| The issue | What was asked, and its history | Edited with a `## Changes` log |
| An ADR | Why a decision was taken | Never edited; superseded by a new ADR |
| The docs | How things work now | Updated whenever the code changes |

**Just enough docs.** Only what the code cannot easily tell: what a module or feature is for, how to use, run or configure it, flows across modules, external integrations, non-obvious constraints. No signatures, file-by-file walkthroughs or generated listings, and no history. A few lines in an existing document beat a new file, and the review flags docs that only repeat the code.

**A reading guide in every docs folder.** The docs folder of each project gets a `README.md` ([template](../skills/flow-setup/docs-readme-template.md)) that tells readers the docs are deliberately short, and points them to the code for implementation, to the ADRs for decisions, and to the issues for what was asked. It also keeps a contents list, updated whenever a document is added or removed.

The docs folder and the project's own rules are set in the **Docs** section of `docs/agents/workflow.md`.
