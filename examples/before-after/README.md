# Before/after examples

What [`flow-before-after`](../../skills/flow-before-after/SKILL.md) puts in a pull request, on an invented coffee shop called Brewly. Nothing here is installed into projects.

## A screen

The change adds prices and a bar with the order total. This is [`output/web/before-after.md`](output/web/before-after.md), as the script writes it; a short video goes below the table.

| | Before | After |
|---|---|---|
| Menu | ![Menu, Before](output/web/menu-before.png) | ![Menu, After](output/web/menu-after.png) |
| Menu, two items added | ![Menu, two items added, Before](output/web/menu-two-items-added-before.png) | ![Menu, two items added, After](output/web/menu-two-items-added-after.png) |
| Menu, desktop | ![Menu, desktop, Before](output/web/menu-desktop-before.png) | ![Menu, desktop, After](output/web/menu-desktop-after.png) |

What the agent wrote for it: [`web/cases.mjs`](web/cases.mjs).

## An API

The change turns one drink into a list of items, gives the total a currency, and answers a bad order with a 422 instead of a 500. The result is [`output/api/before-after.md`](output/api/before-after.md), and it comes from [`api/cases.mjs`](api/cases.mjs).

## Run them

```sh
./run.sh
```

It builds a throwaway repo for each example and writes `output/` again. The project file each one uses is in `project/docs/agents/before-after.mjs`.
