---
name: flow-before-after
description: Before/after proof of a change for its pull request - screenshots and a video of a web UI, or the old and new JSON of an API. Use when flow-work reaches the PR of a change that shows in a screen or a response, or when the user runs /flow-before-after or asks for a before/after of a branch or PR.
---

# flow-before-after

A script does the work: it runs the base branch and the current code side by side, takes the same screenshots or sends the same requests to both, and writes the Markdown for the PR. You only say what to compare and look at the result.

Run it without asking. Skip it when the user said no for this task, when `docs/agents/workflow.md` has `Before/after in PRs: off`, or when the change shows in no screen and no response (a refactor, docs, CI).

## 1. Project setup, once per repo

`docs/agents/before-after.mjs` says how the app starts and where its data comes from. If it exists, go to step 2. Otherwise write it, reusing the mocks, fixtures or seeds the repo's tests already have. It is committed with the task.

```js
export default {
  start: 'npm run dev -- --port {port} --strictPort', // {port} is filled in; PORT is also set
  // cwd: 'apps/web',             // where to run it, in a monorepo
  // prepare: 'npm ci',           // in the base copy, instead of linking node_modules: when dependencies changed,
                                  // or for a venv, a build or generated code (Prisma…)
  env: side => ({ DATABASE_URL: `postgres://localhost/app_${side}` }), // side: 'before' or 'after'

  // Screens: fake the API
  async setup(page) {
    await page.route('**/api/**', route => route.fulfill({ json: [] }))
  },

  // Responses: throwaway data
  seed: 'npm run migrate && npm run seed', // on each side, before start
  // headers: async url => ({ authorization: `Bearer ${await testToken(url)}` }),
  // ignore: ['createdAt'],       // fields that change on every run
}
```

**Never use production, a shared database or real people's data.** Both sides read the repo's `.env` files, so `env` must override every URL and key in them that reaches real data; `() => ({})` only if none does. The two sides may run different migrations, so each needs its own database. If there is no safe data to run on, don't compare: say so in the PR.

## 2. What to compare

Write `.flow/work/<id>/cases.mjs` (outside `flow-work`, any git-ignored path) with only what the change affects, six cases at most:

```js
export const shots = [
  { name: 'Race', path: '/races/1' }, // mobile
  { name: 'Race, desktop', path: '/races/1', device: 'desktop' },
  { name: 'Chat open', path: '/races/1', run: page => page.getByRole('tab', { name: 'Chat' }).click() },
  { name: 'Notice', path: '/', only: 'after', viewport: { width: 844, height: 390 } }, // did not exist before
]
export async function video(page) { // only when something moves or takes several steps
  await page.goto('/races/1')
}
export const requests = [ // sent in order, so a GET can follow a POST
  { path: '/races/1' },
  { method: 'POST', path: '/races', body: { name: '' } }, // include the error case, if it changed
]
```

- Shots also take `context` (Playwright context options) and `setup(page)`, run before the page opens, for example to log in.
- Requests also take `name`, `headers`, `ignore` and `only: 'after'`.

## 3. Run it

From the repo root, with `<skill>` being this skill's folder and the labels in the PR language (`git fetch origin` first; with no remote, `--base` is the local target branch):

```sh
node <skill>/scripts/before-after.mjs --base origin/<PR target> --cases <cases.mjs> --out .flow/work/<id>/before-after --labels 'Before,After,No change'
```

A failed "before" shows a dash, and so does everything when the base has no app that starts. A failed "after" is a wrong case or a bug: fix it.

**Shots need Playwright** (requests don't). To see if it is there: `node <skill>/scripts/before-after.mjs --check`. When it is missing, never skip the screenshots in silence and never install it without the user's OK. Say in one line what it is (a tool that opens the app in a browser and takes the pictures) and ask, with what each option leaves behind:

- **Only for flow, on this machine** (recommended): nothing changes in the project. It goes in `.flow/work/tools/`, which git ignores, plus a browser of about 150 MB shared by all projects:
  `npm install --prefix .flow/work/tools playwright && npx --prefix .flow/work/tools playwright install chromium`
- **In the project**, when its tests will use it too: `npm install -D playwright && npx playwright install chromium` (with the project's package manager). It changes `package.json`, so it goes in a commit.
- **Not now**: only the requests are compared, and the PR says that there are no screenshots.

With their OK, run the command, check again and go on. If it fails, show the error in plain words and help them fix it (no Node, no network, a missing system library: `npx playwright install-deps` on Linux). If only the browser is missing, run just the second command.

## 4. Look before publishing

- **Shots**: open **only** `overview.png`, which has every pair in one image. Look for anything cut off, overlapping, empty or still loading.
- **Requests**: read `before-after.md`, the whole file of any the script says it cut, and the values of any whose hidden values differ. Every difference must be one the task asked for; a removed or renamed field breaks whoever reads it, so tell the user.

A real defect is fixed before the PR, with a test, like a failed check. The script hides values under names such as `token` or `password`; check that nothing else private shows.

## 5. Publish

Append `before-after.md` to the PR body file (with `cat`, not by retyping it), under a heading in the PR language, and say in one line that the data is fake.

- **Requests only**: nothing to upload.
- **Shots on GitHub** (`gh` 2.108 or later): save the body file inside the output folder and, from there, pass each line of `attachments.txt` with `--attach` to `gh pr create` or `gh pr comment`. `gh` replaces the relative paths.
- **Shots elsewhere, or with an older `gh`**: use the host's own upload if there is one. If not, say in the PR that they could not be attached and give the user the folder and wait until they say it is uploaded: closing the task keeps that folder. Never commit the images.
