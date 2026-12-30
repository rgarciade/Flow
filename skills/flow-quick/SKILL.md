---
name: flow-quick
description: Make one small change fast, from the request to the pull request, with a single stop - a text, a colour, a size, a button, a small adjustment or an obvious one-line fix. No plan, no subagents and no task needed. Use when the user runs /flow-quick, or asks for a tweak that fits in one sentence and leaves nothing to decide, in a repo set up with flow. Anything bigger goes to flow-work.
---

# flow-quick

For a change that takes longer to plan than to make. You do it all yourself, in this session: no subagents, no plan, no records, no notes. The user is asked **once**, at the end, with the change already made. Don't read `flow-work`: everything needed is here.

## Is it small?

All of these must be true:

- It can be said in one sentence, and there is only one reasonable way to do it.
- It touches a few lines, in one to three files.
- It changes no data, API contract, permission, login, payment or dependency.

If one fails, say which in one line and propose `/flow-work` with the same request. The same if it **grows** while you work: stop, say what you found, and propose moving to `flow-work` on this branch. Never finish a big change here because it is half done.

If one detail is missing ("bigger", but how much?), choose the sensible value, following the project's own scale or tokens, and say it at the end. Ask first only when the options lead to different places in the code.

## Steps

1. **Read** `docs/agents/workflow.md` (base branch, commands, languages). If it does not exist, use the repo's default branch and its usual commands; don't run a setup for this. If the request contradicts that file (another base branch, another language), ask which one holds. With a task id, read the task with `view-task` in `docs/agents/tracker.md`.
2. **Find every place.** Search for the text, value or component before touching it: the same text may be in a translation, a test, an email or another screen. Change the ones the request means, and mention the others at the end.
3. **Branch.** If `git status` shows changes that are not yours, leave them alone, and ask only if they are in the same files. From the updated base branch (`git fetch`, `git pull --ff-only`), create `quick/<slug>`, or `task/<id>-<slug>` with `create-branch` when there is a task. A branch just made for this change, with no commits of its own, is used as it is. If the user is on the branch of a task in progress and the change belongs to it, make it there.
4. **Change it**, the way the code around it does it.
5. **Tests.** Update a test only when it checks the very thing the user asked to change. Any other test that fails means the change does more than it should. Add a test only for a fix of behaviour, not for a text or a style.
6. **Check**: the tests of what you touched, the typecheck and the lint. Then read your own diff once: only what was asked, nothing left behind, no text cut off or overlapping.
7. **Picture**, when it shows in a screen and `Before/after in PRs` is not `off`: one shot with `../flow-before-after/SKILL.md`, if `docs/agents/before-after.mjs` and Playwright are already there. If they are not, don't set them up for this: say how to see the change (the screen, and the command that starts the app).

## The one stop

One short message, then wait:

```markdown
**Done: the login button now says "Sign in".** Nothing is committed yet.

- `LoginView.vue:42`: the text.
- `LoginView.test.ts:18`: the test that looked for the old one.

The tests and the types pass. The registration screen still says "Log in" (`RegisterView.vue:30`); I left it as it is.

Shall I commit it, push it and open the pull request?
```

- **Yes**: commit (Conventional Commits, no AI attribution unless the repo uses it), push, and open the PR with `open-pr` to the base branch, or to the group branch for a child task. The body says what changed and why in a few lines, with the picture, and the `closing-reference` if there is a task. Give the link and finish.
- **A correction**: make it, check again, and show the same message.
- **No**: leave it uncommitted, and say in which branch it is.

That yes covers this commit, this push and this PR, nothing else. **Never merge**: the user does.

## Comments on its PR

Run `/flow-quick` again on that branch. Read them with `pr-comments`, say in one line each whether it is right and what you would do, and with the user's OK make the small ones the same way. One that is not small goes to `flow-work`.
