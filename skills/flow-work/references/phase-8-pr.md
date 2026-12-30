# Phase 8: Final report and PR

Read from `SKILL.md` when the task reaches this phase. Its hard rules still hold.

**Before/after, first.** If the change shows in a screen or in an API response, read `../flow-before-after/SKILL.md` and follow it, in every mode and without asking. Skip it when the user said no for this task, or when **Before/after in PRs** is `off` in `docs/agents/workflow.md` (a missing setting means `auto`). A defect it shows is fixed before the report, with its test first, as "Tests for the fixes, first" in `references/phase-7-review.md` says, then the re-review and the `test` and `fix` commit commands of that phase. Tell the user in one line what it was; ask first only when the fix would change something the plan or the task states. If it wrote or changed `docs/agents/before-after.mjs`, that file goes in a commit command before the PR. The result goes in the PR body; if it could not be made, the PR says why in one line.

Write the report in this shape:

1. **Detailed summary** at the top:
   - what now works, in concrete terms;
   - each acceptance criterion from the description with ✅ or ❌ (the same text, not a rewording);
   - test results, and the manual verification results if any;
   - review findings fixed and left open;
   - any deviation from the plan;
   - the tests that already failed before the task (`failing before`), if any;
   - the documents created or updated;
   - the ADR candidates, which become ADRs in the next step.
   - propose ticking the met criteria in the description (`edit-description`, needs the user's OK).
2. **Files to review, in vertical order**: tests → entry point → logic → data. One `path:line` link per file, with one line on what changed. The user reviews the code; do not ask them to skip it.
3. **Short summary** at the end: three lines at most.

**Close in one round.** The report is followed by several small decisions: ticking the met criteria, the ADR drafts and opening the PR (with the move to "in review"). Ask the ones that apply together, right after the report, as in `../flow-setup/asking-questions.md`, instead of one stop each. Then carry out what the user accepted in the order below, stopping only where a commit command has to be run.

**Write the ADRs**, before the PR. For each ADR candidate from the plan that still holds after implementation and review, draft `docs/adr/<NNNN>-<title>.md` from `references/adr-template.md` (location and language as in `docs/agents/domain.md`). Show the drafts to the user and write them once they approve; if an ADR supersedes an older one, propose updating the old one's status too. Give the commit command `git add docs/adr && git commit -m "docs(<commit-ref>): add ADR-<NNNN> <title>" && git push`. Skip this step when there are no candidates.

**Check the base branch.** Before opening the PR, follow `references/base-drift.md`: fetch, and if the target branch has commits the task branch lacks, propose merging it in (`git merge origin/<target>`, with the user's OK; never a rebase), then re-run the Phase 6 checks.

Then open the PR, if the user said yes in the closing round, with `open-pr`:

- `--base`: the group branch for a child task, or the base branch for a standalone task.
- Title and body in the PR language from `docs/agents/workflow.md`.
- The `closing-reference` for this task in the body, plus a link to the parent task if there is one.

Then create the summary record on the task, with the PR link (when records are files in the repo, see below), and move the task to "in review" if the user accepted it in the closing round (skip it when `move-status` is not used). The user reviews and merges the PR. Tell them in one line that comments on the PR are answered by running `/flow-work <ref>` again, from any agent.

**Close the state note**, last, as "Closing it" in `references/state-note.md` says.

## Records in files, or no PR

- **Records are files in the repo** (the task folder alternative, or tasks kept as local files): write `summary.md` **before** opening the PR, with the branch instead of the PR link, and give its commit command (`docs(<commit-ref>): summary`) with the ADRs. A record written after the PR would never be committed.
- **No code host** (`open-pr` is `none`): there is no PR. Create the summary record all the same, with the branch in place of the PR link. After the report and the commits, give the user the exact merge command (`git switch <target> && git merge --no-ff <task branch>`) and wait. Once they say it is merged, close the state note with `merged without PR` in place of the PR link, and follow "After the merge" in `SKILL.md`.
