# Asking questions

How the flow skills ask the user. Read it before your first question.

## Ask everything in one round

- **Gather first**, then ask the independent questions together. Never one by one.
- **Ask one alone only when its answer changes the others**, and say that more follow.
- **Skip what is already settled** by the code, the task or an earlier answer: say what you assumed.
- **Propose an answer for each question**, put it first, and say why in a few words.
- **Never ask about something the user has not seen**: what a question mentions is in this same message, or is explained in it.

## Keep the text and the questions apart

A plan, a report or a list of findings is **text to read**; a question is **something to answer**. Mixed in one block, neither can be read.

1. **First the text**, complete, as a normal message in Markdown: headings, short lists, blank lines between blocks.
2. **Then the questions**, in their own block, after everything else.

**With a question tool that has selectable options** (for example `AskUserQuestion` in Claude Code):

- Write the text as a message **before** calling the tool. Never put a plan, a summary, a list or code inside the question or its options: the tool shows them as one run of text, with no line breaks.
- **Question**: one or two sentences, about one decision. **Option**: a label of up to five words and one sentence on what it means in practice. The proposed answer goes first, marked as recommended, and the free-text option stays open.
- Never number the options inside the question ("1) … 2) …"): each one is an option of the tool.
- If a question needs more context than that, explain it in the message and name it in the question ("Date format, point 2 of the plan: which one?").
- If the tool takes fewer questions per call than you have, make several calls.
- If your harness hides the message while the tool is open, don't use the tool for that round: write the questions as below.

**Without one**, end the message with the questions, each option on its own line:

```markdown
## Questions

**1. What should the file be called?** Several downloads on the same day are common.

- **a) `recordings-2026-11-04.csv`** (recommended): a new download does not replace the last one.
- **b) `recordings.csv`**: always the same name.

**2. Should an empty list still download a file?**

- **a) Yes, with only the header** (recommended): the button always does the same.
- **b) No**: the button is disabled.

"OK" accepts 1a and 2a.
```

After asking, stop and wait.

## Explain what is new or complex

If a question touches something not yet discussed, or hard to follow (a pattern, a library, a trade-off with consequences that are not obvious, a setting whose name does not explain it), explain it in two or three plain lines in the message, before the questions. If it needs more, add "explain it first" as an option.
