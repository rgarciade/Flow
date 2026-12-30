# Phase 5: Tests (strong) and the test gate

Read from `SKILL.md` when the task reaches this phase. Its hard rules still hold.

If the user agreed that the whole task has no testable seam, skip this phase: the agreed manual verification steps take the place of the tests, and Phase 6 ends by running them. If only some parts are untestable, write the tests for the rest as usual.

Brief a tests subagent with the plan key. It writes only test files, matching the globs in `docs/agents/workflow.md`, at the confirmed seams and following `references/tests.md` and `references/mocking.md`. It runs them and confirms each fails **for the expected reason**: missing behaviour, not a syntax, import or setup error. It saves under `flow/<repo>/<id>/tests` and returns one line per scenario with its `path:line` link and its failure reason, and flags every **edge case**:

- a test that departs from its approved scenario, or a scenario left without a test;
- a scenario tested at a different seam than the one agreed, or a test that mocks the code it checks;
- an expected value or behaviour the plan did not settle, which the tests subagent had to choose;
- a test that still fails for a reason other than the expected one.

**Semi-autonomous mode.** Check the hand-back yourself: every approved scenario has a test at its confirmed seam, and every test belongs to a scenario. A mismatch is an edge case too.

- With edge cases: present only those, in the format below, and wait for the OK on them.
- Without: don't wait. Show in one message the number of tests, that each fails for the expected reason and the command to run them, and go on to Phase 6.
- In both cases, record the tests with the `.flow/work/<id>/approved-tests/` manifest (see below) at the gate; the user's OK on the edge cases does not commit anything. The `test(...)` commit comes in Phase 6, before the `feat` one. Once the user confirms that commit, its hash becomes the approved-tests reference: save it in the tests note and in the state note's `approved tests` line, and use it for the checks in Phases 6 and 7.

**Pair mode.** Present every test to the user. This message is a long list, one line per test, so shape it for fast scanning, with the action first, numbered lines, no preamble and no recap (`references/phase-messages.md`).

- First line: the action, "Review the tests and reply OK to continue."
- One numbered line per scenario: what it checks, with a link to the test.
- The command to run them.

Wait for the OK. If the user wants changes, send them to the tests subagent and present again.

After the OK, give the commit command, for example:

```sh
git add <test files> && git commit -m "test(<commit-ref>): <summary>" && git push
```

This commit is the record of the approved tests. Once the user confirms it is done, its hash is the approved-tests reference: save it under `flow/<repo>/<id>/tests` and in the state note's `approved tests` line. If the user does not want this commit, copy the test files to `.flow/work/<id>/approved-tests/` with a `sha256sum` manifest, and use that as the record instead.
