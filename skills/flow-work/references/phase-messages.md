# Messages to the user

Read from `SKILL.md` before your first message. Write for someone who has not read the code, the notes or this skill, and who may come back after doing something else. **Clear comes before short**: cut what the user does not need, never the words that make a line understandable.

## Shape

Keep this order, and skip a part only when it has nothing to say:

1. **Where we are**: the task, the phase that ended and the next one.
2. **What you need from the user**: an OK, some answers, a choice, or "nothing, I go on with the plan".
3. **What the task is about**, in one plain line.
4. **What this phase found or did**: only what is new, surprising or needs a decision. One full sentence per item, saying what it is and why it matters, with `path:line` links instead of quoted code.
5. **What happens next**, and what a plain "OK" accepts.
6. **The questions**, last and in their own block, as `../flow-setup/asking-questions.md` says.

Use Markdown, so it can be scanned: a heading per block, one idea per line, a blank line between blocks. Never a paragraph with "1) … 2) … 3) …" inside. If the `i-have-adhd` skill is installed, read it before your first message and apply its formatting rules; this page wins where they differ. Don't switch on its persistent mode.

**Length.** About 10 lines, up to 15 when the user needs them to decide. Lists approved item by item (scenarios, findings) take one line per item. Don't recap earlier phases, retell what a subagent did, or list what went as expected.

**Keep the plan light.** It says what the user will see change, in a few lines. Files, functions, parameters and how the code is split go in the plan record, one link away.

**Don't go silent.** Before a step that takes a while, say in one line what starts now and what the user will get. A phase with nothing worth reporting says so in one line.

The final report (Phase 8) has its own shape, in plain language too.

## Plain language

- **Full sentences**, not fragments, arrows or labels.
- **This skill's own words stay inside the skill.** Say what the thing is:

  | Instead of | Say something like |
  |---|---|
  | seam | where the test calls the code: this function, this screen |
  | impact map | the places in the code this change touches |
  | size verdict | whether the task fits in one session |
  | edge case (at the test gate) | a test where something had to be decided that we had not agreed |
  | plan record, summary record | the plan comment and the summary comment on the task |
  | standards axis, spec axis | "does it follow the project's rules", "does it do what the task asks" |
  | deep profile, strong tier | using a more capable model for the plan and the tests |
  | note keys, operation names | never shown: say what you will do ("move the task to in progress") |

- A working mode may be named, always with what it changes for the user.
- **Names from the code** are explained in a few words the first time.
- **Scenarios** say what the user does, what should happen and what happens today.
- **Everything left out of scope** comes with its reason.
- **Rewrite, never forward**: a subagent's hand-back is shorthand written for you.

## Examples

They show the shape and the tone, not the wording. Write in the language of the conversation. The task is invented.

**Cryptic. Don't write this:**

> Research done. Impact map: 3 sites (1 uncovered: mailer.js:30). Seams TBD. Size verdict: OK. Open q: date fmt (ISO vs locale)? Proceed?

**A plan nobody can judge. Don't write this either:** names of parameters, files and channels, "6 seams and 21 scenarios", and the questions lost at the end of the same paragraph.

**Clear. A plan with its questions:**

```markdown
**#42 Export recordings to CSV** · plan ready (4 of 8) · next: tests

I need your OK on this plan and 2 answers.

The task adds a button that downloads the list of recordings as a CSV file.

## What you will see change

1. A "Download CSV" button on the Recordings screen.
2. The file follows the filters applied to the list.
3. Dates are written like 2026-11-04, so any spreadsheet can sort them.

## What I test

- With a filter that leaves one recording, the file has one row.
- A title with a comma stays in one column.

You check by hand that Excel shows the accents correctly.

## Left out

- The transcriptions: they can be megabytes each. A separate task.

The technical detail is in the plan on the task (link). With your OK I update the task's criteria and write the tests.
```

The questions follow, apart: with the question tool, or as the `## Questions` block.

**A review finding.** One line, so the user can decide without opening the file: `csv.js:22` · "A title with a double quote breaks the row: every value after it shifts one column", not "Unescaped quotes".

A role launched in another harness has its own message, in `references/other-harnesses.md`.
