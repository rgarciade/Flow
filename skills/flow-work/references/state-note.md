# The state note

Read from `SKILL.md` before you first write it, and again when the PR is opened.

The orchestrator keeps it, under `flow/<repo>/<id>/state` (where notes live: `references/roles.md`, "Notes").

```
phase: <last phase finished | parked | 9 PR review> · next: <phase>
done: <one short line per finished phase, kept: what it produced or settled, e.g. "research: 3 places touched, fits one session">
mode: <semi-autonomous | pair | autonomous>
profile: <standard | deep>
branch: <task branch>
failing before: <none | list or count + note key; tests that already failed before any change>
approved tests: <commit hash, the manifest path, or "not yet">
running: <role @ where it runs (subagent | orca:<harness> | …), started <HH:MM>; or "none">
waiting on: <the questions asked and not yet answered, or "nothing">
decided: <one line per user decision not yet written to the task>
pending commits: <commit commands given and not yet confirmed, or "none">
```

- **Rewrite it whole**, never add another or append to it: it is the current state, not a history, and stays under about 12 lines. Remove what is settled from `waiting on`, `decided` and `pending commits`.
- **When**: at the end of every phase, when the mode or the profile changes, and whenever you stop to wait for the user.
- **`running:`** is set right before launching a role and goes back to `none` as soon as its result is in. Any other value found later means that role's session closed before it finished.

## Closing it

When the PR is opened (Phase 8), or the task ends without one.

Rewrite `flow/<repo>/<id>/state` as a closed **pointer**: four lines at most, no knowledge. It exists only so a later session, Phase 9 or `flow-status` can find the PR and ask `pr-status` whether it is still open. What the task built lives in the code, the tests, the ADRs and the tracker records, which can be verified; nothing else is kept.

```
<ref> <title> · closed <YYYY-MM-DD>
task: <task link> · PR: <PR link | merged without PR | abandoned: <reason>> · branch: <task branch>
```

- **Closing means replacing, never appending.** The result is exactly the pointer: a note with `phase:`, `done:`, `running:`, `waiting on:` or `pending commits:` lines is not closed, whatever it says at the end. If the file already holds the progress note, overwrite it whole. This holds when Engram is blocked or missing too: never leave `phase: closed` as a last line of the log.
- **Then clean up.** Delete the working files in `.flow/work/<id>/` (git-ignored: notes, briefs, the approved-tests copy, whose reference is now the `test` commit). Keep until the merge `cases.mjs`, which a comment on the PR may need again, and `before-after/` when the user still has to upload the images themselves. Without Engram, the folder also keeps `state.md`, the pointer. The other exception is when the user chose not to commit the tests: the copy and its manifest are then the only reference, so keep that subfolder (`approved-tests/`). With Engram, the phase notes may stay in Engram; closing never exports them.
- **Where it is saved**: with Engram, under the state key; without it, in `.flow/work/<id>/state.md` (git-ignored, the one file that stays). Nothing is written to the repo's tracked files.
- A pointer whose PR is merged or closed may be deleted.
- It needs no confirmation: tell the user in one line that the task closed and the working folder was cleaned.
- If the task is parked or abandoned, the closing rules of `references/park-task.md` apply instead.
- A closed pointer has no progress fields and no `running:` line. While its PR is open, `/flow-work <ref>` goes on in Phase 9 (`references/pr-review.md`). Once the user agrees what to do with a comment, the pointer becomes a progress note (`phase: 9 PR review`) until that is done, and is closed again.
