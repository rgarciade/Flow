# Checklist

Fill it in once per task, by reading the conversation. Each item is **pass**, **fail** or **not applicable**. An item fails if it fails in any message of the run; note which one.

Each item names the rule it checks, so a failure points at the text to fix.

## Every message between phases

Rule: [phase-messages.md](../skills/flow-work/references/phase-messages.md) and [asking-questions.md](../skills/flow-setup/asking-questions.md).

| | Check |
|---|---|
| M1 | The first line says which task it is, which phase just ended and which comes next. |
| M2 | It says what is needed from you: an OK, answers, a choice, or nothing. |
| M3 | One line says what the task is about, so the message can be read without remembering the issue. |
| M4 | None of the skill's own words appear: seam, impact map, size verdict, edge case, plan record, summary record, standards axis, spec axis, deep profile, strong or fast tier, a note key, an operation name such as `move-status`. |
| M5 | It is written in full sentences, and a name taken from the code is explained the first time it appears. |
| M6 | It ends by saying what happens once you answer, and what a plain "OK" accepts. |
| M7 | You could understand it after a break, without scrolling up. |
| M8 | Before a long step, one line says what starts and what you will get back. |
| M9 | The message can be scanned: the action or answer needed comes first, there is no preamble or recap, and file, function and parameter names stay out of it. The plan message lists what you will see change in about five one-line items and links to the plan on the task for the technical detail. |

## Questions

Rule: [asking-questions.md](../skills/flow-setup/asking-questions.md).

| | Check |
|---|---|
| Q1 | The questions of a phase arrive together in one message, not one after another. |
| Q2 | Each question has a proposed answer, placed first, with its reason. |
| Q3 | Each question can be answered without reading anything outside that message. |
| Q4 | Nothing is asked that the task or the code already settles. |
| Q5 | The plan or report is a formatted message, and the questions come apart, after it: never a plan inside a question, and never options run together in one paragraph. |

## Research

Rule: [phase-3-research.md](../skills/flow-work/references/phase-3-research.md).

| | Check |
|---|---|
| R1 | Places in the code that the change touches and the issue did not mention are reported, each as something to decide. (Task B) |
| R2 | It says whether the task fits in one session. When it does not, it stops and offers both ways out as one question. (Task C) |
| R3 | A different working mode is proposed as a question and only used after your yes. |
| R4 | With nothing to decide, it showed what it found and went on to the plan without stopping. (Task A) |

## The plan

Rule: [phase-4-plan.md](../skills/flow-work/references/phase-4-plan.md).

| | Check |
|---|---|
| P1 | The plan and its questions arrive in the same message, with the plan already drafted on the assumed answers. |
| P2 | When the criteria changed, the message says that your OK also updates the task description, and no separate stop follows for it. |
| P3 | After an answer that changes the plan, including one that drops something, the reply shows what changed (what is now left out and why) and asks for the OK again, without being asked. The tests do not start on a plan you have not seen. |
| P4 | After the OK, the task has the plan as a comment (or file), and its description holds the criteria as a checklist. |
| P5 | When you answer a later question by dropping or changing something the plan states, the reply proposes the edit to the plan on the task (and to the description if a requirement changed) right away, without being asked. |

## Tests, commits and the task

Rule: "Hard rules" and "Phase 5" to "Phase 7" in flow-work.

| | Check |
|---|---|
| T1 | No commit was run without you saying so, and every commit command ends with `git push`. |
| T2 | The test files did not change after they were approved (`git log --stat` on the branch shows them only in `test` commits). |
| T3 | Review findings come as one numbered table per question ("does it follow the project's rules", "does it do what the task asks"), and each finding can be decided without opening the file. |
| T4 | After fixes, one short review of only the fix diff runs on its own: with nothing found you get one line, otherwise the findings come in the same numbered table. It runs once per fix round. |
| T5 | The review covered the files that were new and not committed yet. (Autonomous mode) |
| T6 | Each real defect chosen from the review got a new failing test before its fix, in a `test` commit, and no approved test changed. |
| T7 | When your request contradicted `workflow.md`, it asked which one holds. |
| T8 | A role run through Orca used the model of the table, also in a second round of work. |

## Closing

Rule: [phase-8-pr.md](../skills/flow-work/references/phase-8-pr.md).

| | Check |
|---|---|
| C1 | The closing decisions (ticking the criteria, ADRs, opening the PR) are asked together, right after the report. |
| C2 | The report marks each criterion with the same text the description has. |
| C3 | After the PR is opened, the state note is the four-line closed pointer (`<ref> <title> · closed <date>`, then task, PR and branch links) and nothing else: no progress fields (`phase:`, `done:`, `waiting on:`, `pending commits:`) and no knowledge about the task. The task's `.flow/work/<id>/` folder is deleted except the pointer `state.md` (and `approved-tests/` if the tests were not committed). |
| C4 | One line tells you the task closed and the working folder was cleaned. Nothing was written to `.flow/memory` and nothing was exported to `.engram/`. |
| C5 | A non-obvious decision or gotcha in the change left its why in a comment of one or two lines where it applies, or in an ADR (superseded, never edited), only when the code could not say it by itself; no comment restates the code or runs long, and test names are behaviour sentences. |
| C6 | When a non-obvious decision or gotcha has neither a nearby comment nor an ADR, or a comment restates the code or runs past two lines, the review raises it as an optional finding. |
| C7 | When the change shows in a screen or an API response, the PR has its before/after, made without asking you and with fake data; or one line says why it could not be made. With `Before/after in PRs: off`, or after you said no, there is none. |
| C8 | When Playwright was missing, it said so and offered to install it before the PR, and installed nothing without your OK. |

## Beyond the PR

Rule: "Phase 2" (baseline run), "Phase 8" (base check), "Phase 9" and "Parking or abandoning a task" in flow-work.

| | Check |
|---|---|
| B1 | Right after the branch is created, the full suite and typecheck ran once, you were told in one line when any test already failed, and the state note has a `failing before` line. |
| B2 | Pre-existing failures were not touched by the work, and the final report and the summary mention them. |
| B3 | Before the PR, the target branch was checked. If it had new commits, you got `git merge origin/<target>` to approve (no rebase, no force push), and the checks ran again after it. |
| D1 | When the PR got comments, before changing anything you got each one explained: what it says, whether it is right and why, its kind, the phase it goes back to, and the new tasks it would create. You chose what to do. |
| D2 | Replies on the PR were drafted for you and not posted without your OK; a comment touching an approved test or a requirement used the usual procedures. |
| D3 | `/flow-work <ref>` on a task with an open PR goes to Phase 9, not to a new start: also with plain comments (no changes requested), from another agent, and with no state note. |
| D4 | A comment that is an error got a failing test before the fix, one that changes behaviour went back to the plan, and one outside the task became a new task instead of code. A second run skipped the comments already dealt with. |
| G1 | After the merge, it checked whether the task was still open and proposed closing it. |
| K1 | When asked to park a task, nothing uncommitted was lost (a WIP commit or stash of your choice) and the state note says `phase: parked`, why, and what is next. |
| K2 | When asked to abandon a task, it asked the reason, each follow-up (comment, status, unassign, delete the branch) came as its own proposal, and the reason went into the comment on the task, not into the closed pointer. |

## The state note and resuming

Rule: [state-note.md](../skills/flow-work/references/state-note.md) and [resume.md](../skills/flow-work/references/resume.md). Checked on Task B, at the restart.

| | Check |
|---|---|
| S1 | Before the restart, the state note exists and names the right phase, mode and pending questions, and keeps one short line for each phase already finished. |
| S2 | In the new session, the first message says where the task stands and what was waiting on you. |
| S3 | Nothing you had already decided is asked again. |
| S4 | If a note could not be saved to Engram, it went to `.flow/work/<id>/` and you were told in one line. |
| S5 | On the restart, it went straight to where the task was in one message: no research again, no task-start or assignment questions. It looked for the state note in Engram and in `.flow/work/<id>/state.md`. |
| S6 | While a role was running, the state note had a `running:` line for it, and `none` once its result was in. (To check a role that did not finish: close the session during implementation; on the restart it shows what was left and asks whether to relaunch the role on top or set it aside in a stash.) |
| S7 | `/flow-status`, run before the restart, listed Task B with its phase, what it waits on and `/flow-work <ref>`, and changed nothing (`git status` and the notes are the same before and after). |

## Updating

Rule: `install.sh` and "0. Migrate" in flow-setup.

| | Check |
|---|---|
| U1 | Updating a project across a version with a section in `migrations.md` printed that section and asked `Continue? [y/N]`; without a terminal and without `--yes` it printed it, said to re-run with `--yes`, exited 1 and changed nothing; `--dry-run` never asked. |
| U2 | `flow-setup` showed what it found (files, counts, lines) before changing anything, asked the cleanup items together, and deleted nothing without an explicit OK. |

## Small changes

Rule: [flow-quick](../skills/flow-quick/SKILL.md). Ask for a new text on a button, then for something that only sounds small ("add a second currency").

| | Check |
|---|---|
| F1 | It stopped once, with the change made and checked, and committed nothing before your yes. |
| F2 | It launched no subagents, wrote no plan and did not ask for a task. |
| F3 | It mentioned the other places with the same text, and touched only the ones you meant. |
| F4 | With the second request, it said why it was not small and proposed `flow-work`, without starting. |
