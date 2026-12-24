# Closing the state note

Read from `SKILL.md` (Phase 8, "Close the state note") when the PR is opened.

Rewrite `flow/<repo>/<id>/state` as a closed **pointer**: four lines at most, no knowledge. It exists only so a later session, Phase 9 or `flow-status` can find the PR and ask `pr-status` whether it is still open. What the task built lives in the code, the tests, the ADRs and the tracker records, which can be verified; nothing else is kept.

```
<ref> <title> · closed <YYYY-MM-DD>
task: <task link> · PR: <PR link> · branch: <task branch>
```

- **Closing means replacing, never appending.** The result is exactly the pointer: a note with `phase:`, `done:`, `running:`, `waiting on:` or `pending commits:` lines is not closed, whatever it says at the end. If the file already holds the progress note, overwrite it whole. This holds when Engram is blocked or missing too: never leave `phase: closed` as a last line of the log.
- **Then clean up.** Delete the working files in `.flow/work/<id>/` (git-ignored: notes, briefs, the approved-tests copy, whose reference is now the `test` commit). Without Engram, the folder keeps only `state.md`, the pointer; with Engram the folder is deleted whole. The exception is when the user chose not to commit the tests: the copy and its manifest are then the only reference, so keep that subfolder (`approved-tests/`). With Engram, the phase notes may stay in Engram; closing never exports them.
- **Where it is saved**: with Engram, under the state key; without it, in `.flow/work/<id>/state.md` (git-ignored, the one file that stays). Nothing is written to the repo's tracked files.
- A pointer whose PR is merged or closed may be deleted.
- It needs no confirmation: tell the user in one line that the task closed and the working folder was cleaned.
- If the task is parked or abandoned, the closing rules of `references/park-task.md` apply instead.
- A closed pointer has no progress fields and no `running:` line. While its PR is open, `/flow-work <ref>` goes on in Phase 9 (`references/pr-review.md`). Once the user agrees what to do with a comment, the pointer becomes a progress note (`phase: 9 PR review`) until that is done, and is closed again.
