# Autonomous mode

How `flow-work` runs when the user explicitly asks it to work on its own. Read from `SKILL.md` only after the user's yes.

For a task that is not complex, the user can ask for it when starting the task or at any point (see "Working modes" in `SKILL.md`) ("work on your own", "autonomous mode"). You may also suggest it after research, when the size verdict says the task is small. Never switch to it without the user's explicit yes. When `docs/agents/workflow.md` sets `autonomous` as the default working mode, that is the yes for tasks that research finds small and simple, and only for those.

In autonomous mode, chain the phases without stopping for routine confirmations:

- **Skip:** showing each phase's result and waiting, the research summary, the seams confirmation, the test gate and the progress lines. Take the plan's assumed answers when they are clearly safe.
- **Still stop for** what really needs the programmer:
  - a decision the issue and the plan don't settle, where a wrong guess would cost real rework;
  - a request that contradicts `docs/agents/workflow.md` ("When the request and the settings disagree" in `SKILL.md`);
  - a test that looks wrong (`references/approved-test-change.md`), or a check you cannot make pass;
  - a task that turns out bigger than it looked;
  - anything that leaves the machine or changes shared state: commits, pushes, status moves, issue edits, the PR, merging the target branch into the task branch (`references/base-drift.md`), and replies on the PR review (`references/pr-review.md`);
  - comments on the PR: explain them and wait before changing any code or creating a task (`references/pr-review.md`, step 2);
  - parking or abandoning a task (`references/park-task.md`).
  - The task branch is the exception to the shared-state stop: the user already confirmed it in Phase 1, so creating it with `create-branch` needs no new stop, even when that also creates it on the remote.
- **The baseline run still happens** (Phase 2), and its failing tests are in the report.
- **The state note is still kept.** Update it at the end of every phase, as in pair work: it is what lets the task continue if the session is interrupted.
- **Tests stay frozen.** With no test gate, record the tests with the `.flow/work/<id>/approved-tests/` manifest right after writing them, and check them against it as usual.
- **Commits come at the end.** Instead of a commit command per phase, give the user two commands with the final report, each ending with `&& git push`: `test` with the test files, and `feat` with everything else, including what the review fixed. Those fixes touch the same files, so they can no longer be a commit of their own.
- **The final report is never skipped.** It also lists every assumption you made on the user's behalf, so they can check them.

The user can leave autonomous mode at any moment ("stop", "back to pair mode"). Go back to stopping at every phase from there.
