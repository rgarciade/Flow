# Changelog

What changed in each version of the flow skills. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The skills are instructions for an agent, so a change here can change what the agent does in your project without any code changing. Each version therefore starts with **Behaviour changes**: what the agent now does differently, asks differently, or is allowed to do. Read that part before updating a project copy.

**Which version do I have?** A project install records it in `.agents/skills/<skill>/.flow-version`. Copies installed before 0.1.0 show a bare commit hash: treat them as older than 0.1.0 and read all of it.

**Updating a project.** A version that changes the structure of your repo has a section in [`skills/flow-setup/migrations.md`](skills/flow-setup/migrations.md): what the update does, what stays unused, and what `flow-setup` offers to clean. `install.sh --project` prints it and asks before updating (`--yes` to skip the question); `flow-setup` finds the leftovers and asks before removing anything.

**Version numbers.** While the version is 0.x, a minor version (0.2.0) may change behaviour and a patch version (0.1.1) never does.

## [0.19.0] - 2026-12-30

Evals not run: the version was tried on one real task instead (Claude Code, with implementation in OpenCode through Orca), from research to the merged pull request. The last three behaviour changes below (contradictions with `workflow.md`, tests for review fixes, the model check) came out of that task and have not been tried yet.

### Behaviour changes

- **Pull requests show the change before and after.** The new `flow-before-after` skill runs the base branch and the current code side by side. For a screen it takes the same screenshots of both and records a short video; for an API it sends the same requests to both and shows the old and new JSON with the changed lines marked. `flow-work` runs it at the start of Phase 8 **without asking**, only when the change shows in a screen or a response, and looks at the result before opening the PR.
- **How to turn it off.** Say so for one task, or set the new `Before/after in PRs` setting to `off` in `docs/agents/workflow.md`. A missing setting means `auto`, so existing repos get it when they update.
- **It writes one file in your repo**, `docs/agents/before-after.mjs`, the first time: how the app starts and where its fake data comes from. It never uses production or shared data, hides values under names such as `token` or `password`, and never commits images.
- **It needs Node 20 or later and, for screenshots, Playwright.** If Playwright is missing, the agent tells you what it is and offers to install it, only on your machine or in the project; it never installs it without your OK. API responses are compared without it.
- **Comments on the PR: run `/flow-work <ref>` again, from any agent.** It now reads any comment, not only when changes were requested. Before touching anything it explains each one: what it says, whether it is right, and whether it is an error, an improvement, a change of behaviour or something for a new task. Then it goes back only to the phases needed (plan, tests or code); before, everything was treated as a small fix.
- **New `flow-quick` skill for small changes** (a text, a colour, a button). No plan, no subagents and no task needed: it makes the change, checks it and asks once, before the commit and the pull request. Bigger changes still go to `flow-work`, which suggests it for tiny tasks.
- **Plans and questions no longer come in one block.** The plan is a formatted message; the questions come after it, apart, each option on its own line or in the question tool.
- **Research no longer stops when there is nothing to decide.** It shows what it found and goes on to the plan, which always waits for your OK.
- **After a merge, it checks that the task is closed**, and proposes closing it. GitHub closes it on its own only when the pull request goes into the default branch, so child tasks stayed open and blocked the next one.
- **Updating with `install.sh` asks before replacing files you edited** in the project's copies (`--yes` to accept). A misspelled option stops it; before, `--dryrun` installed for real.
- **When your request contradicts `workflow.md`, it asks.** For example, a pull request in Spanish when the file says English: it asks which one holds, instead of choosing.
- **Fixes from the review get a test first.** A tests subagent adds a failing test for each real defect you choose to fix, before the fix, and it goes in its own `test` commit.
- **It checks the model of a role run through Orca.** Another round of work starts a new worker with its model, instead of reopening the finished one, which could lose it.

### Changed

- `flow-work` loads much less: its main file has what every task needs, and each phase is read when the task gets there.
- The vendored `setup-matt-pocock-skills` is gone: `flow-setup` has its own short template for `docs/agents/domain.md`. An existing `domain.md` stays as it is.
- The overview diagram tells how flow works in four steps, for someone who does not know it yet.
- CI runs tests of the installer and of the before/after script, and checks that the diagrams match their sources.

### Fixed

- Installing again from a checkout with no version tag asked about the same migration every time.
- In autonomous mode, the review did not see new files, because nothing was committed yet.
- Closing a task deleted screenshots you still had to upload by hand.
- A session cut off right after opening the pull request left the task with no summary; the next `/flow-work` writes it.
- Tasks kept as files in the repo, or with no code host, had no way to end: the summary is now committed before the pull request, and a task can end with a local merge.
- The before/after script failed when the base had no app yet, lost the API comparison when Playwright was missing, showed nothing for images, and put very long lines in the pull request.

## [0.18.0] - 2026-12-09

### Behaviour changes

- **The repo keeps only what can be verified.** Closing a task no longer writes a note about what was built, where, decisions and gotchas. The state note becomes a four-line pointer (`<ref> <title> · closed <date>`, then task, PR and branch links), kept only so a later session can find the PR with `pr-status`. The task's `.flow/work/<id>/` folder is still cleaned: it is deleted except the pointer `state.md` (and `approved-tests/` if the tests were not committed). The code, the tests, the ADRs and the tracker records are what lasts.
- **The `Task memory` and `Engram sync` settings are removed.** `flow-work` no longer writes `.flow/memory/<id>.md`, no longer imports or exports `.engram/`, and the research phase no longer reads closed notes of earlier tasks. Existing `.flow/memory/` files are no longer read and can be deleted; the two settings in an existing `workflow.md` are ignored.
- **The why lives in the code.** Briefs now say: names, types, structure and tests carry the meaning, and test names are behaviour sentences; comments are the exception, only when the code cannot say it, in one or two lines at that spot; no comment restates the code; an architectural decision goes to an ADR (superseded, never edited). The Standards review reports, as optional, a non-obvious decision or gotcha with neither a nearby comment nor an ADR, and comments that restate the code or run long.
- **Updating shows what changes first.** `install.sh --project` prints the new `skills/flow-setup/migrations.md` section for this version and asks `Continue? [y/N]` (`--yes` skips it; without a terminal it refuses and changes nothing). `flow-setup` has a new first step, "Migrate", that finds the leftovers and offers to remove them, and `flow-work` says in one line when it sees any.
- **New optional `Code map` setting.** `none` (default), `graphify`, `codegraph` or `other`. When set, the research phase queries the map to locate the zones a task touches and treats what it returns as a lead to verify against the code. `flow-work` never installs it or commits it; its output folder must be git-ignored. `flow-setup` asks about it with its other questions.

## [0.17.0] - 2026-11-23

### Behaviour changes

- **The agent's working files move from `.scratch/flow/<id>/` to `.flow/work/<id>/`.** Notes saved without Engram, briefs and the approved-tests copy now live there. Git-ignore only `.flow/work/`, never all of `.flow/` (`.flow/tasks/` and `.flow/memory/` are meant to be committed): `flow-setup` checks it. A task started before this version keeps working: resuming it also looks in `.scratch/flow/<id>/`, and `flow-status` reads both.
- **When a role runs in another harness, the message says first that you have to wait.** A `⏳ Waiting` line names the role, the harness and the model and says it is not running here, then who wakes whom (it reports back and the flow continues on its own, or you have to say it is done), then what it does and what comes next. Before, the status was buried in a list of details.
- **Notes are short and in a fixed shape.** Each role's note follows `references/note-shapes.md`: about 20 lines, with no log of commands run, no rejected options and no retelling of the diff. The state note is rewritten whole each time and stays near 12 lines. Before, it was appended to and a finished task could leave over 300 lines of notes.
- **Closing a task leaves only the closed note.** It is written as a replacement of the progress note (also when Engram is blocked or missing), and without Engram the task's `.flow/work/<id>/` folder is deleted afterwards.

## [0.16.0] - 2026-11-22

### Behaviour changes

- **The review can run on two harnesses at once.** In the `review` row of `docs/agents/workflow.md`, `claude + codex` (a `+`, not a comma) launches both on the same two review questions, and the findings come back merged into the same two tables. The Level column says who saw each one (`must fix · both`, `optional · Codex`), and a finding both saw is shown as must fix. A comma still means fallback, and the two can be combined: `claude + codex, opencode`.
- **If one of the two has no quota, cannot be launched or ends without its result, the review goes on without it.** You are told in one line which one did not take part. Nothing waits for it, retries it or stops the task. If neither is usable, the next harness of the row (or a subagent) takes the review.
- **The review prefers a harness different from the one that implemented.** With several usable harnesses in the `review` row, `/flow-work` picks the first that did not write the change, even if it is not first in the row. If they are all the same one, it reviews anyway and tells you in one line that it was not independent. When it cannot tell who implemented, or has more than one real choice, it asks you which harness should review, with a recommendation.
- The short re-review after the fixes still runs on one harness only.
- `flow-setup` offers the option when it asks who takes the review role, and does not recommend it by default: it uses the quota of both.

## [0.15.0] - 2026-11-21

### Behaviour changes

- **Messages from `/flow-work` are shorter.** The body aims for about 10 lines, up to about 15 when you need them to decide, and never at the cost of information you need. File paths and the reasoning behind minor points go in the notes, with a link. Questions still come with a recommended answer.
- **The PR comments table (`/flow-work`) and the task table (`/flow-status`) are narrow too**, four short columns like the review table, so they stay readable in a narrow terminal.

## [0.14.0] - 2026-11-21

### Behaviour changes

- **The review findings of `/flow-work` come in a narrower table.** Four columns (`#`, level, finding, proposed fix) instead of five, with the file and line at the start of the finding and short cells. Before, a wide table could make the terminal fall back to a vertical "key: value" layout that was hard to scan. Longer detail stays in the notes. Which findings you choose, and how, does not change.

## [0.13.0] - 2026-11-12

### Added

- **`install.sh --dry-run`** (also through `npx`). It shows what an install or update would copy, update or skip, with the version each skill goes from and to, and changes nothing. For a project install it also lists the files edited in the project's copies since they were installed, which an update would overwrite.
- Project installs now write a `.flow-manifest` file in each skill (a hash per file), which is how the dry run spots local edits. Commit it with the skills. Copies installed before this version have no manifest, so the dry run says it can't tell whether they were edited.

Skills unchanged: no behaviour changes. The dry run was tested on a scratch repo: new install, update with a changed, an added and a removed file, a copy with no manifest, and `--dir` creating nothing.

## [0.12.0] - 2026-11-12

### Behaviour changes

- **`/flow-work` with no task and nothing to make one from** (for example a fresh session after the terminals closed) shows the tasks in progress, as `flow-status` does, and asks which one to resume or whether to start a new one.

### Changed

- `flow-work`'s resume and `flow-status` read a task's state with the same steps, now written once in `skills/flow-work/references/task-state.md`, so a task looks the same from either one.

## [0.11.0] - 2026-11-12

### Behaviour changes

- **Resuming goes straight to where the task was.** With a task branch or a state note, `flow-work` skips the task-start questions (confirmation, assignment, status) and never goes back to research: one message says where the task stands and it continues once you confirm. It always looks for the state note in both places, Engram and `.scratch/flow/<id>/state.md` (where it lands when a save to Engram failed), and uses the newer one. Uncommitted changes on the task branch are treated as part of the task.
- **The state note records the running role** (`running:`), set before a role starts and cleared when its result is in. On resume, a role left running means its session or terminal closed under it. If it ran in another harness, `flow-work` first checks whether that agent is still working. Otherwise it shows you what the role left and asks whether to relaunch the role on top of those changes or set them aside in a stash; you run the stash command.
- Parking a task waits for a running role first.

Evals not run: the resume items (S5 to S7) need a real session in a project; to be checked on the next task resumed in AIRecorder.
- `flow-work`'s description now covers resuming or continuing a task, so "where did we leave task 174?" loads the skill instead of being answered by hand.

### Added

- **`flow-status`**: a read-only overview of the tasks in progress in the repo and all its worktrees. It reads their state notes from Engram and `.scratch/`, plus the task branches, and lists each task with its phase, what it waits on, uncommitted changes, unpushed commits and a role that did not finish. It ends with the command to continue each one. It changes nothing.

## [0.10.0] - 2026-11-12

### Behaviour changes

- **Orca orchestration first for roles in another harness.** When Orca is the manager and its orchestration guide is available, the role starts as an Orca worker (`orchestration worker-start --worktree current`): the agent ends its turn, Orca wakes it with `worker_done`, and the worker closes itself. A question from the worker is answered only when the task or your answers settle it; otherwise it comes to you. Launching on a terminal and waiting for it (0.9.0) stays as the fallback, for an older Orca or for Herdr.
- The permissions `flow-setup` shows for Claude Code also cover `orca orchestration worker-start`.

## [0.9.0] - 2026-11-12

### Behaviour changes

- **The agent waits for a role run in another harness, and closes it.** A harness launched through Orca or Herdr never exits or reports back on its own: it prints its answer and sits idle. The agent now launches it as a terminal, asks it to write its note and print `FLOW-<ROLE>-DONE`, waits in a loop until it goes idle, checks for that line, and closes only that terminal. Idle without the line means it is waiting for something, which goes to you. After about 45 minutes it asks you whether to keep waiting.
- **`flow-setup` explains the permissions for launching other harnesses.** When a role goes to `<manager>:<harness>` and the flow runs in Claude Code, it shows the allow rule and the auto-mode exception to add to your own settings (or through `/permissions`), and says what allowing it means. It never writes them itself.

## [0.8.1] - 2026-11-12

### Changed

- When the task is confirmed, the agent says in one line which roles will run in another harness (for example "implementation runs in OpenCode through Orca"), so your OK on the task covers those launches.
- If your harness's permission system blocks the launch of another harness (for example Claude Code's auto mode), the agent never retries it with a reworded command. It tells you what blocked it, runs the role on the next harness or as a subagent, and says how you can allow it next time.

## [0.8.0] - 2026-11-12

Evals were not run for these changes.

### Behaviour changes

- **New Phase 9: answering the PR review.** When the PR gets review comments (or you resume a task whose PR is open with changes requested), the agent reads them with the new `pr-comments` operation and shows a numbered table with a proposal for each (fix, discuss, decline). It fixes what you pick, re-runs the checks and the re-review, and gives the commit command. Replies on the PR are drafted and posted only with your OK. The summary record is updated with an edit that asks.
- **The target branch is checked before the PR.** The agent runs `git fetch origin` and, if the target has commits the task branch lacks, proposes `git merge origin/<target>` (never a rebase). It stops on conflicts and re-runs the checks after the merge.
- **A baseline run after the branch is created.** The full suite and typecheck run once; tests that already fail go in the state note (`failing before`) and the research brief. "The suite passes" then means "no new failures", and the old failures are never fixed unless the plan covers them. The final report and the summary record mention them.
- **Parking or abandoning a task.** Parking saves the work (WIP commit or stash, your choice) and sets `phase: parked` in the state note. Abandoning proposes, each with your OK, a comment, a status move, unassigning and deleting the branch, and saves the reason in the closed note.
- Autonomous mode stops for the merge of the target branch, replies on a PR review, and parking or abandoning.
- **No empty stops.** The agent stops only when you have something to decide, review or run. When the next step is already agreed and there is only one way forward (for example, implementation after you confirm the test commit), it says in one line what starts and goes on, instead of asking "shall I continue?". Semi-autonomous mode stops at every phase that brings you something to decide or review, not at every phase.

### Changed

- `pr-status` on GitHub also returns `reviewDecision`; the tracker template and the GitHub tracker file have the new `pr-comments` operation.
- New references: `pr-review.md`, `base-drift.md`, `park-task.md`. The state note has a `failing before` line and a `parked` phase, and the summary record lists the tests that failed before the task.
- `docs/flows.md`, `docs/usage.md` and `evals/checklist.md` describe the new flows.

## [0.7.1] - 2026-11-11

### Changed

- Autonomous mode says the task branch needs no new stop when `create-branch` also creates it on the remote: the user confirmed it in Phase 1.
- The review in another harness follows the `review` row of the roles table; "Claude with Codex" is now only an example, not a fixed pairing.
- `references/code-review.md` says that, when run from `flow-work`, the fixed point and the spec come in the brief, so the agent never asks for them.

## [0.7.0] - 2026-11-11

### Behaviour changes

- **New setting, Task memory (`repo` or `local`), asked by `flow-setup`.** Without Engram, the closed note of a finished task is written to `.flow/memory/<id>.md`. With `repo` you get a `docs(<commit-ref>): save task memory` command to commit it, so it reaches every machine and teammate; with `local` (also when the setting is missing) the folder is git-ignored and you are told it stays on this machine. The research phase of later tasks reads closed notes from Engram, or from `.flow/memory/` without it. With Engram nothing changes.
- **Turning a task into a parent no longer renames its branch.** If the task branch has no commits, the agent creates the group branch for the parent from the updated base branch, pushes it, switches to it and proposes deleting the old task branch locally and on the remote, with the exact commands, which run only with your OK. With commits it asks you, as before.
- **The test gate is explicit in semi-autonomous mode.** The tests are always recorded with the `approved-tests` manifest at the gate, with or without edge cases; the `test` commit comes in Phase 6 before the `feat` one, and once you confirm it, its hash becomes the approved-tests reference.
- **A role run in another harness gets its notes as files.** If notes live in Engram, the agent exports what that role needs to `.scratch/flow/<id>/` first and passes the paths; the role writes its result there and the agent saves it to Engram afterwards.
- **After the fixes in Phase 7, one short automatic review looks only at the fix diff.** Nothing found: one line to you. Something found: the same numbered table, and the agent asks. At most one pass per fix round.

### Changed

- `flow-work` now says it is not a job that runs on its own unless you choose autonomous mode, and names the **Harnesses** section (not **Agents**) as where the default working mode is set.
- Two blocks of `flow-work/SKILL.md` moved into `references/other-harnesses.md` and `references/state-note.md`, with no other change.
- `evals/README.md` has a "Before a release" section: run the evals and note the result in the CHANGELOG entry. Evals were not run for these changes.

## [0.6.0] - 2026-11-11

### Behaviour changes

- **The task's state note keeps a short line for each finished phase,** not only the last one: what the phase produced or settled (for example "research: 3 places touched, fits one session"). When the task is resumed, the agent reads how it got there, not just where it stands. When the PR is opened the progress lines are deleted, and only what a later task needs (what was built, where, what to watch out for) moves into the closed note.

## [0.5.0] - 2026-11-11

### Behaviour changes

- **When one of your answers drops or changes something in the plan, the agent updates the plan itself.** In the plan round, if an answer takes something out (or changes it), the reply shows what changed (what now stays out and why, the criteria, scenarios or manual checks affected) and asks for the OK again, without being asked. The tests never start on a plan that differs from the last one you saw.
- **The same holds after the plan is approved.** When a later answer (a test question, a review finding, a closing question) drops or changes something the plan record or the task description states, the agent proposes the edit in the same message, with its line under "Changes to the plan", instead of waiting for the end of the implementation. The edit still needs your OK.

## [0.4.2] - 2026-11-11

### Added

- `npx github:rgarciade/Flow --project <repo>` installs or updates a project without cloning, for the public repo. `package.json` carries the version used for `.flow-version` in that case: keep it equal to the tag when releasing. `--user`, `--claude` and `--dir` still need a clone.

## [0.4.1] - 2026-11-11

### Added

- A check in `evals/checklist.md` (M9) for the scannable messages and the light plan message.
- `install.sh --project` warns when the project's `.gitignore` ignores a skill it just installed (a repo that lists its skills one by one needs a `!.agents/skills/<name>/` line for each), so teammates are not left without it.

## [0.4.0] - 2026-11-11

### Behaviour changes

- **`flow-work` writes every message to you in the scannable format of the `i-have-adhd` skill**, when it is installed: the action first, numbered steps, no preamble or recap. Before, only the list of tests in pair mode used it. The flow's own message shape and plain-language rules still win where they differ.
- **The plan message is lighter.** It lists, in a few one-line items, what you will see change; file, function and parameter names stay in the plan on the task, one link away.

### Added

- `install.sh` now also installs the `i-have-adhd` skill (MIT, version 0.4.1, copied into `vendor/i-have-adhd/`). A skill of yours with that name is kept, and `flow-work` uses it.
- A worked example of a plan message that is too dense (`skills/flow-work/references/phase-messages.md`).

## [0.3.0] - 2026-11-11

### Behaviour changes

- **Changing only the harnesses or models no longer asks for a second approval.** When you run `flow-setup` just to change them, your answers to its three rounds count as the confirmation: it writes the section and shows the before and after in the same message. Nothing is committed, so the diff is the review.
- **The short `## Agent skills` block in `AGENTS.md` or `CLAUDE.md` is brought up to date on that path too.** It is the one exception to "touch only that section": if its text differs from the current template (a repo set up with 0.1 still says "model tiers"), `flow-setup` updates it in place and shows it. It never creates the other file. `tracker.md`, `domain.md` and the docs `README.md` stay untouched.

## [0.2.0] - 2026-11-11

### Behaviour changes

- **Harnesses and models are defined once per harness, and `flow-setup` walks you through them.** "Harness" is Claude Code, OpenCode, Codex and the like. The section of `docs/agents/workflow.md` is now called **Harnesses** (`flow-work` still reads a section called **Agents**, as in 0.1.0) and has two tables: the harnesses you have (where each runs, `subagent` or `<manager>:<harness>` such as `orca:opencode` or `herdr:claude`, with its strong, fast and optional deep model and its effort) and, per role, an ordered list of harnesses. When the first has no quota left, `flow-work` moves to the next and tells you. The deep profile now means that the strong roles use their harness's deep model. The split is fixed by role: usage is not balanced across subscriptions. `flow-setup` asks for this in a round of its own, and can be run again just to change the harnesses or models, touching only that section. A repo with the older **Models** section keeps working as before.

## [0.1.0] - 2026-11-11

The first tagged version. It gathers everything up to this point; the list below covers what changed for copies installed before 2026-11-11.

### Behaviour changes

- **Your OK on the plan now also authorises editing the task description.** When the plan refined the acceptance criteria, the plan message shows them and says so, and one OK covers the plan and that edit. Before, the edit was a separate stop.
- **The plan arrives in one round.** It comes already drafted on an assumed answer for each question, with the questions in the same message. Before, the questions came first and the plan after.
- **The closing decisions are asked together**, right after the final report: ticking the met criteria, the ADRs, the Engram export, opening the PR and moving the task to "in review". Before, each was its own stop.
- **`flow-work` writes a state note for every task** (`flow/<repo>/<id>/state` in Engram, or `.scratch/flow/<id>/state.md`), reads it when a task is resumed, and rewrites it as the task's memory once the PR is opened. That last step needs no confirmation. The research phase of later tasks reads those notes.
- **A note that cannot be saved to Engram goes to `.scratch/flow/<id>/`** in the repo, and you are told. Make sure `.scratch/` is git-ignored.
- **A repo can say who runs each role and which mode tasks start in.** The new **Agents** section of `docs/agents/workflow.md` sets the default working mode and, per role, whether it runs as a subagent or in another coding agent through an agent manager such as Orca (for example the review in Codex when the flow runs in Claude). Without the section nothing changes: semi-autonomous, and subagents for every role. Run `flow-setup` again, or copy the section from `skills/flow-setup/workflow-template.md`, to use it.
- **Messages between phases have a fixed shape and no line budget**: where the task stands, what is needed from you, what the task is about, what the phase found, the questions, and what happens next, in plain words without the skill's internal vocabulary.

### Added

- Worked examples of cryptic and clear phase messages (`skills/flow-work/references/phase-messages.md`).
- One shared rule for asking questions, read by the three skills (`skills/flow-setup/asking-questions.md`).
- `evals/`: sample tasks and a checklist to check how the skills behave after a change.
- This changelog, version tags, and the version in `.flow-version`.
- CI: a link check for the Markdown files and ShellCheck for `install.sh`.
- An MIT licence.

### Changed

- The rules for the task's records and for team visibility moved from `flow-work`'s `SKILL.md` to its `references/` folder. Their content is the same.
- `install.sh --project` writes the version tag to `.flow-version` instead of a bare commit hash.

[0.19.0]: https://github.com/rgarciade/Flow/tree/v0.19.0
[0.18.0]: https://github.com/rgarciade/Flow/tree/v0.18.0
[0.17.0]: https://github.com/rgarciade/Flow/tree/v0.17.0
[0.16.0]: https://github.com/rgarciade/Flow/tree/v0.16.0
[0.15.0]: https://github.com/rgarciade/Flow/tree/v0.15.0
[0.14.0]: https://github.com/rgarciade/Flow/tree/v0.14.0
[0.13.0]: https://github.com/rgarciade/Flow/tree/v0.13.0
[0.12.0]: https://github.com/rgarciade/Flow/tree/v0.12.0
[0.11.0]: https://github.com/rgarciade/Flow/tree/v0.11.0
[0.10.0]: https://github.com/rgarciade/Flow/tree/v0.10.0
[0.9.0]: https://github.com/rgarciade/Flow/tree/v0.9.0
[0.8.1]: https://github.com/rgarciade/Flow/tree/v0.8.1
[0.8.0]: https://github.com/rgarciade/Flow/tree/v0.8.0
[0.7.1]: https://github.com/rgarciade/Flow/tree/v0.7.1
[0.7.0]: https://github.com/rgarciade/Flow/tree/v0.7.0
[0.6.0]: https://github.com/rgarciade/Flow/tree/v0.6.0
[0.5.0]: https://github.com/rgarciade/Flow/tree/v0.5.0
[0.4.2]: https://github.com/rgarciade/Flow/tree/v0.4.2
[0.4.1]: https://github.com/rgarciade/Flow/tree/v0.4.1
[0.4.0]: https://github.com/rgarciade/Flow/tree/v0.4.0
[0.3.0]: https://github.com/rgarciade/Flow/tree/v0.3.0
[0.2.0]: https://github.com/rgarciade/Flow/tree/v0.2.0
[0.1.0]: https://github.com/rgarciade/Flow/tree/v0.1.0
