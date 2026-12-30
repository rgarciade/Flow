# Tests first

Read by the plan and tests roles. Adapted from mattpocock/skills (MIT, see `LICENSE`).

Name tests with the words of the project's glossary, if it has one, and respect the ADRs of the area you touch.

## What a good test is

It checks behaviour through a public interface, not how the code does it: the code can change entirely and the test still holds. It reads like a specification ("a user can check out with a valid cart"). Examples in [tests.md](tests.md); when to mock in [mocking.md](mocking.md).

## Seams: where tests go

A **seam** is the public boundary you test at, where behaviour can be seen without reaching inside. Tests live at seams, and only at the ones the user agreed in the plan: you can't test everything, and agreeing them first puts the effort on the critical paths. For each one, say what it catches and what it misses. Prefer a few seams high up (a screen, an endpoint, a module's public function) over many small ones inside.

## Order

- **Red before green.** In flow, the tests of the agreed scenarios are written first and frozen; then comes the minimum code that passes them.
- **The danger of writing them together is imagining behaviour nobody asked for.** So write only the agreed scenarios, one test each. A task is one small vertical slice: if the list of tests is long, the task is too big.
- **Refactoring is not part of it**: it belongs to the review.

## Don't

- **Tie tests to the implementation**: mocking internal collaborators, testing private methods, or checking through a side door (the database instead of the interface). The sign: the test breaks on a refactor that changes no behaviour.
- **Repeat the code in the assertion** (`expect(add(a, b)).toBe(a + b)`, or a snapshot worked out the same way): it can never fail. Expected values come from somewhere else: a known result, a worked example, the task.
