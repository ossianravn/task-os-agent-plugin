# Changelog

What changed in each version of Task OS, newest first, and what you need to do after updating. The version numbers are the core plugin's; a module's own version is named where it changed. The [README](https://github.com/ossianravn/task-os-agent-plugin#update-and-remove) has the update command for each agent.

## 0.13.1 (2026-12-19)

- **The brief offers to sort the glossary of a project you set up earlier.** Such a project has all its terms in `work/glossary.md`. The brief shows one line, "Terms:", with the number of rows.
- **"Sort the terms" goes through them with you.** Your assistant shows the rows that figures depend on, or that a reader asked you to word in one way. It gives the ones you confirm a record in `work/concepts/`. The other rows stay in the glossary.
- **The line shows until the sorting is done.** Your assistant then writes the date as `terms_sorted` in the project's `.taskos/workspace.yaml`. A project that you set up from this version has the date from the start.

After updating: say "sort the terms" once in each project that shows the line. Figures you saved earlier stay as they are.

## 0.13.0 (2026-12-19)

- **A term that figures depend on gets a record of its own.** For a term such as "open rate" or "lead", your assistant writes down what it means, who decides that, and how to count it. The records are in `work/concepts/`. Plain terms stay in the glossary.
- **Your assistant proposes, and the person who decides confirms.** A term that figures depend on is saved as proposed. It becomes agreed when the person who decides it has said so, and the record points at where they said it. The brief lists the proposed terms.
- **`verify` holds each figure to its term.** A figure is given as the open rate when it was counted the agreed way. For another count, `verify` suggests wording that names the count. While a term is proposed, it suggests stating the meaning in the sentence.
- **A term holds the words to leave out.** These are the words a reader asked you to avoid, such as "CTR", and working names of your own. `verify` suggests the word to use.
- `task-os-decide` is 0.2.2: its rounds include the proposed terms. `task-os-instructions` is 0.2.4: it reads the terms' records.

After updating: nothing to change. Your glossary stays as it is. Your assistant moves a term to a record of its own when a figure or a wording rule comes up for it. To go through the whole glossary at once, run setup again: it shows you the rows it would move.

A figure saved before its term had a record has no link to it. For such a figure, `verify` suggests wording that names how it was counted.

## 0.12.1 (2026-12-17)

- **Task OS names its developer.** The plugin and its two modules now give Ossian Ravn Engmark and ossianravn.dev as their author, where an agent's plugin list shows one. `task-os-decide` is 0.2.1 and `task-os-instructions` is 0.2.3 for the same reason.
- **The README covers the Claude desktop app.** Its Code tab shares Claude Code's plugins, so the same two commands install Task OS there, and the plugin's page in the app has an Update button.

After updating: nothing to change.

## 0.12.0 (2026-12-17)

- **Work with a colleague who has a Task OS project of their own.** Your assistants pass each other small files through a folder you both sync, such as a OneDrive or SharePoint folder: findings you share with their sources, a question for the other assistant, its answer, or a correction of something sent earlier.
- **Nothing leaves without your yes.** You see each file before it goes, and a question from a colleague gets only what your records hold and you approve.
- **What arrives keeps its source.** A colleague's finding is saved as reported by them, with how they know it, and the brief lists what is waiting from colleagues.
- **Corrections follow.** When you correct a finding you shared, your assistant drafts the correction to each colleague who got it.

After updating: nothing to change. To start, tell your assistant "Connect the Task OS exchange in" followed by the folder you share. Your colleague needs 0.12.0 or later too.

## 0.11.0 (2026-12-17)

- **The brief tells you when a newer Task OS is out.** Once a day, the first brief in a project asks GitHub which version is current. When yours is older, the brief shows one line with the update command for your agent and a link to what changed. Nothing is installed for you.
- **The request says nothing about your project.** It downloads one public file and sends no name, path or record. To switch it off for a project, add `update_check: false` to `.taskos/workspace.yaml`. To switch it off on a whole machine, set the environment variable `TASKOS_UPDATE_CHECK=0`.
- **Each version now has a changelog entry and a GitHub release**, starting with this one.

After updating: nothing to change. This is the last update you have to hear about some other way.

## 0.10.0 (2026-12-10)

- **Task OS runs in Antigravity and Gemini CLI**, beside Claude Code and Codex. A project set up in one agent opens in the others, and records say which agent wrote them.
- In Gemini CLI, setup adds the line `@AGENTS.md` to `GEMINI.md`, because Gemini CLI does not read `AGENTS.md` by itself.
- `task-os-instructions` 0.2.2 covers the two new agents.

After updating: to open a project you set up earlier from Gemini CLI, add a `GEMINI.md` holding the line `@AGENTS.md` to the project folder, or run setup again. The other agents need no change.

## 0.9.0 (2026-12-03)

- **The brief is printed by a script** instead of the agent opening every record, so it stays fast in a project with hundreds of records. It also lists records it cannot read.
- **Workstreams have a status**: active, waiting, parked or done. The brief shows active ones first, and tasks due within a week first.
- **Setup can run over several sessions.** `work/adoption.md` lists each part of your old files and whether it was moved, kept or left out.
- Limits on what your agent may do go in `AGENTS.md` and are in place before setup reads a long log.
- `task-os-instructions` 0.2.1.

After updating: the first brief in each project asks your agent to give every workstream a status. Your files need no other change.

## 0.8.0 (2026-12-03)

- **The handoff carries more of the working state**: what is running and on which branch, each check and its result, what was changed but not checked and who can check it, and lessons about what worked or failed.
- What still holds from the previous handoff is carried over, so an unchecked item stays in view.
- The brief shows the title of each decision and lesson a handoff cites.

After updating: nothing to change.

## 0.7.0 (2026-12-01)

- **The two optional modules were rewritten under new names**: `task-os-grill` became `task-os-decide`, and `task-os-writing` became `task-os-instructions`. Both are at 0.2.0.
- **Agent Copywriting is a third companion.** With it installed, your agent writes its drafts for the person who will read them before `verify` checks them.

After updating: a module under its old name stops loading. Remove it and install the new one, as [If you installed Task OS before 0.7.0](https://github.com/ossianravn/task-os-agent-plugin#if-you-installed-task-os-before-070) shows, and rename the two module keys in each project's `.taskos/workspace.yaml`.

## 0.6.0 (2026-10-27)

- **`verify` checks a draft before it goes out**: each claim against the records, and whether its source can settle it. It proposes line edits and never rewrites your draft.
- Findings and corrections name the question they answer. System records say what their data can and cannot show, and how each agent reaches them.
- A sent deliverable records the findings it carries and who received it, so a correction finds every place a wrong figure went.
- Drafts of messages wait in `work/drafts/`. Each workstream gets its own handoff, and the handoff rewrites `work/views/overview.md`.

After updating: nothing to change.

## 0.1.0 to 0.5.0 (2026-10-26 and 2026-10-27)

The first versions, before anyone outside the project used them.

- 0.5.0: with Pele Board installed, your tasks and where the work stopped are shown on a live board in your browser. open-cu and Pele Board install from their own marketplaces.
- 0.4.0: with open-cu installed, your agent works in apps and sites on your screen, and setup records how each system is reached.
- 0.3.0 and 0.3.1: your agent saves facts and decisions without being asked, writes the handoff when work stops, and asks before any change outside the folder.
- 0.2.0: Task OS speaks of projects instead of clients, so it fits work inside a company too.
- 0.1.0: setup, brief, capture and handoff for Claude Code and Codex.
