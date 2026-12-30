# Phase 4: Plan (strong)

Read from `SKILL.md` when the task reaches this phase. Its hard rules still hold.

This is where the task gets its detail. The issue gives the big picture and some leads; the plan turns them into precise criteria, seams, scenarios and steps against the code as it is now. Expect it to refine or even contradict the issue: that is the point, and the description is then updated with a `## Changes` line.

Brief a plan subagent with the issue and the research key. Point it to `references/tdd.md`, `references/tests.md` and `references/mocking.md` in this skill's folder. It saves under `flow/<repo>/<id>/plan` and returns:

- Questions that remove ambiguity, each with the answer it would assume.
- Refined acceptance criteria and an "out of scope" list. Each out-of-scope item that leaves out a place in the research's impact map gives its reason and evidence.
- The **seams** (public interfaces) to test, each with one line on what it catches and what it misses. Every place in the impact map that the task covers is reached by at least one scenario.
- The test scenarios, one per acceptance criterion where possible.
- **Untestable parts**: anything with no reasonable seam for an automated test (configuration, visual styling, documentation-only changes, infrastructure scripts, third-party dashboards). For each, a short **manual verification** step instead: what to do and what you should observe. Prefer a test whenever a reasonable one exists; this is the exception, not a shortcut.
- An implementation outline: steps, not file-level detail.
- **Docs to touch**: the project documents this task makes stale or genuinely needs (a module's guide, the README, a user guide), following "Just enough docs" in `references/phase-6-implement.md` (put that paragraph in the brief), each with what changes, or "none". Use the folder and rules in the **Docs** section of `docs/agents/workflow.md`; rules in the project's `AGENTS.md` or `CLAUDE.md` take precedence.
- **ADR candidates**: the architectural decisions this plan makes (a new dependency, a pattern, a boundary between modules, a data model change), each with one line on why. Only decisions that are hard to reverse, affect more than one module, or were chosen between real alternatives (see `references/adr-template.md`). Most tasks have none. It also flags any conflict with an existing ADR or with the parent's "Architecture notes", which goes to the user as a question.

Bring the plan to the user in **one round**, not two. Show the plan as it stands with the assumed answers: the refined acceptance criteria, where each test calls the code and what it catches, the scenarios, and any manual verification steps. In the same message, ask the questions, assumed answer first (see `../flow-setup/asking-questions.md`), and ask for the OK on the plan. Say that the OK also updates the task description with these criteria, when step 2 below applies, so that edit needs no separate stop. If an answer changes the plan, including by dropping something it had, update the plan yourself in your reply, without waiting to be asked: show only what changed (what now stays out and why, the criteria, scenarios or manual checks that go or change) and ask for the OK again. Never move on to the tests with a plan that differs from the last one the user saw. Ask a question before showing the plan only when the plan cannot be drafted without its answer.

**If the change shows in a screen**, and `Before/after in PRs` is not `off`, check now whether Playwright is available, as step 3 of `../flow-before-after/SKILL.md` says. If it is missing, its question goes in this same round, so the PR does not have to wait for it.

No test is written at a seam the user has not confirmed, and a part is only verified manually if the user agreed it can't be tested. Save the agreed result back to the same note.

Then update the task (`references/records.md`):

1. Create the plan record (`create-record`) with the agreed seams, scenarios and steps.
2. The description must hold the acceptance criteria as a checklist (`- [ ]`), because the summary record and the final report grade the task against it. If the description has no acceptance criteria section (for example a bug report written from a template), or the refined criteria or the out-of-scope list differ from it, edit the description (criteria as they now stand, the `## Changes` line, and the link to the plan record). The user's OK on the plan covers this edit when the plan message showed the criteria and said so; otherwise show the exact change and wait. Never report "n/n criteria" for criteria that are not written in the description.
