# Roles, models and notes

Read from `SKILL.md` before launching the first role of a session.

## Launching a role

Launch each role as a subagent with your harness's own mechanism: the `Agent` tool in Claude Code (`subagent_type: "general-purpose"`), the `Task` tool in OpenCode and Cursor, the subagent support in Codex or Gemini CLI. If the harness cannot spawn subagents, run the phase yourself, keeping the same brief and hand-back discipline.

Each role uses a model **tier**, **strong** or **fast**, and the **Harnesses** section of `docs/agents/workflow.md` says which harness (Claude Code, OpenCode, Codex…) runs it and with which model. That choice is the user's and overrides any default subagent model. Start each subagent's visible name with the model it runs on, for example `sonnet: tests #42`.

| Role | Tier | Writes files? |
|---|---|---|
| research | fast | no |
| plan | strong | no |
| tests | strong | yes (test files only) |
| implement | fast | yes (never test files) |
| review-standards, review-spec | fast | no |
| fix | fast | yes (never test files) |

**Profiles.** Every task runs on **standard**: each role uses its harness's strong or fast model. Switch to **deep** only after the user's explicit OK, never on your own: the roles on the strong tier then use their harness's **deep model**, when it has one. Propose it, as one question with your reasons and a recommendation, when you judge the task very complex: the impact map spans several modules, there is a hard concurrency, data-migration or security concern, or the plan must choose between real architectural alternatives. Also propose it when a phase on standard does not converge: the user rejects the plan twice, or tests or fixes still fail after two rounds. The usual moment is the end of research, before the plan. The OK holds for the rest of this task only. Don't propose it for routine tasks: most tasks don't need it.

**Who runs each role.** The **Harnesses** section of `docs/agents/workflow.md` has two tables. The first lists the harnesses the user has: where each runs, its strong, fast and deep models and its effort. The second gives each role an ordered list of harnesses, and the tier it uses. Use the first harness of the list that is available and has quota; the others are fallbacks. **The exception is `review`**: prefer a harness different from the one that implemented the change (see `references/phase-7-review.md`). `subagent` means a subagent of the harness running this flow; `<manager>:<harness>`, for example `orca:opencode` or `herdr:claude`, means another harness launched through an agent manager (Orca, Herdr); `<manager>:other` means any harness different from the one running this flow. A section titled **Agents**, from version 0.1.0, is read the same way. Effort is passed only when the table gives one. In the `review` row only, a `+` joins harnesses that run together (`claude + codex`): see "Review with two harnesses" in Phase 7.

If the section is missing, every role is a subagent of this harness. If the repo still has the older **Models** section (two profiles that map the tiers to models, and no harnesses table), use it as before: every role is a subagent on the model its profile gives, and if the harness cannot choose a model per subagent, the subagent inherits the session model.

For a role set to another harness (`<manager>:<harness>` or `<manager>:other`), read `references/other-harnesses.md` before launching it: how to launch it, how it gets its notes without Engram, and what to do when it fails.

Every subagent brief includes:

- The repo path, task id and current branch.
- Pointers, not pasted content: the task (read it with `view-task`), `docs/agents/*.md` including the tracker file, and the notes from earlier phases.
- The rule: read only what the role needs; do not spawn agents; artifacts (code, comments, test names) in English unless the repo already uses another language.
- The rule: subagents cannot talk to the user. When something is not settled by the issue, the plan or the brief, stop and return it as a question, with options and a recommendation. Do not guess.
- The rule **the why lives in the code**: names, types, structure and tests carry the meaning, and test names are behaviour sentences. Comments are the exception: first try to make the code say it (rename, extract, a better test name). Write a comment only when the code cannot, such as a hidden constraint, a workaround or a reason that would surprise a reader, in one or two lines at that spot. Never a comment that restates the code, never a block comment or the history of the change. An architectural decision goes to an ADR (superseded, never edited), not to a note.
- The hand-back contract: **save the full result as a note under the key given, then return at most 15 lines**: outcome, files touched (as `path:line` links), the note key, and any blocker or question for the user. No pasted logs or file contents. The note follows `references/note-shapes.md`: short, in a fixed shape, with no log of commands run and no retelling of the diff. Tell the subagent to read it.

## Notes

Keys follow `flow/<repo>/<id>/<phase>`, for example `flow/my-app/42/research`.

- With the Engram MCP server available: save with `mem_save` (topic key = the note key), read with `mem_search` and `mem_get_observation`, update with `mem_update`.
- Without it: write the note to `.flow/work/<id>/<phase>.md` in the repo and pass that path instead. Make sure `.flow/work/` (only that folder, not all of `.flow/`) is git-ignored.
- **If saving to Engram fails** (the call errors, is blocked, or the note cannot be read back): write that note to `.flow/work/<id>/<phase>.md` instead, pass that path in the briefs, and tell the user in one line that the note went to the repo's `.flow/work/` folder and why. Never go on as if a note had been saved. A subagent that cannot save its note says so in its hand-back and returns the full result in a file under `.flow/work/<id>/`.

Notes are working memory for this session's subagents. The durable record lives with the task.
