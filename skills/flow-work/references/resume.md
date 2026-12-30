# Resuming a task

Read from `SKILL.md` (Phase 1) when the task has a state note, or a branch with commits of its own, and no PR yet.

1. Read the task's state as `references/task-state.md` says (the same steps `flow-status` uses): always in both places, Engram and `.flow/work/<id>/state.md`. Check out the task branch.
2. Check the note against the plan record, the other notes and the commits. If they contradict it, trust the branch and the task, fix the note, and tell the user in one line. With no note, rebuild where the task stands from them.
3. **A role that did not finish** (`running:` is not `none`):
   - In another harness, first check with its manager's guide whether it is still running. If it is, wait for it as `references/other-harnesses.md` says; never launch a second writer.
   - Otherwise look for its result note. If it is complete, use it and go on.
   - If not, show what the role left (`git status` and a short summary of the diff) and ask: relaunch it on top of those changes (recommended when they fit the plan), or set them aside and relaunch from the last commit. The user runs that command: `git stash push -u -m "flow-<id>-<role>-leftover"`.
   - Set `running:` back to `none` once it is settled.
4. Tell the user in one message where the task stands, what was waiting on them, any uncommitted changes, and what you will do next. For a parked task, say why it was parked. If the note says `mode: autonomous`, read `references/autonomous-mode.md`. Go on once they confirm, reading the file of the phase you go back to.

There is no new baseline run, and no new question about the assignment or the status.
