# 014 — The modules are Task OS's own, and Agent Copywriting is a companion

## The modules

The two optional modules were adaptations: `task-os-grill` of the `grilling` and `grill-with-docs` skills, and `task-os-writing` of `writing-for-agents`, all from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT). The user had shared those skills as references for skills of our own, and on 2026-12-01 asked for Task OS's own skills in their place, under names that fit Task OS.

They are now `task-os-decide` (skill `decide`) and `task-os-instructions` (skill `instructions`), version 0.2.0, written new from Task OS's own rules: SPEC.md section 6, the record format, and the cold-read method of [Agent Copywriting](https://github.com/ossianravn/agent-copywriting). No text from the adaptations remains, so their `NOTICE.md` files and the README credit are gone.

- **`decide`**, because what it produces is `decision` records. It sorts each open item: already settled (including a decision someone made in a mail, captured as `reported`), a fact it looks up itself, a choice for the user, or a choice someone else makes, read from `authority` and what their person record says they decide. Asking that other person becomes a drafted question and a task that waits on them, once the user agrees. A round asks at most five items, numbered across the session, so the user can answer a round in one line ("3 yes, 4 B, 5 later"). Plain numbers, because a prefix such as Q collides with quarters ("Q3 yes"). A fact the user states is a `user_stated` finding with `source_settles` judged as for any source, so a figure the user passes on from a report does not count as settled.
- **`instructions`**, because it covers the instructions agents follow: the managed block, skill files, `ways-of-working.md` defaults and pointer lines. It pairs with Agent Copywriting, which covers text people read and leaves out instructions for agents. It adds a table of what loads when, with each place's limit, a check against the other skills' descriptions so each situation has one owner, and a cold run: a subagent with none of the conversation says what it would do with the text in one realistic situation.

Both skills were tested that way before release. The first cold runs found 17 places in `decide` and 12 in `instructions` where the agent had to guess. The main ones: `authority` has no scope, so `decide` now reads it with what the person record's body says they decide, and asks the user when that is unclear; and a decision someone already made in a mail had no place. A second run of the revised `decide` produced a round that matched the intent and found 12 smaller gaps, such as how to reopen a settled item and how to ask another person for a fact; those are fixed too, without a third run.

`workspace.yaml` names them `modules.decide` and `modules.instructions`. Anyone who installed `task-os-grill` or `task-os-writing` removes them and installs the new names. No hub outside the fixtures exists yet, so no workspace needs migrating.

## Agent Copywriting

[ossianravn/agent-copywriting](https://github.com/ossianravn/agent-copywriting) makes the agent write for the person who will read the text: it works out what that reader knows, writes plain statements in any language, and has a subagent with nothing but the page read longer drafts cold. Task OS drafts mails, summaries and corrections for other people, and its person records already hold what each reader knows, so the two fit.

It is a companion, for the reason decisions [009](009-open-cu-from-stage-1.md) and [010](010-pele-board-project-board.md) give: each plugin keeps one install path, owned by its own project. It installs from its own marketplace (`ossianravn/agent-copywriting`, `agent-copywriting@agent-copywriting`), and the Task OS marketplaces do not list it. `setup` recommends it on every platform and gives its documented install commands. The workspace records the choice as `modules.agent-copywriting`.

The `ways-of-working.md` template gains two defaults:

- The agent writes each draft of its own with the `copywriting` skill, before `verify`, and gives it the reader's person record and the communication document for the channel. Record ids, task numbers, basis tags and working names count as context the reader lacks.
- A cold reader is told to skip the Task OS `brief` and read nothing in `work/`. In Codex the cold reader is an ordinary subagent that loads `AGENTS.md`, whose managed block asks for the brief at the start of every session; without this line it could read the project and lose the cold reader's point.

The person's own drafts keep their rule: their structure, order and wording stay, and `verify` suggests line edits. The managed block is unchanged (`v0.5`, 14 lines), because it already sends everything addressed to someone else through `work/ways-of-working.md`.

Known limit: the `copywriting` description is 379 characters, and Codex 0.163.0 shows about 200 in its skill list. Task OS names the skill explicitly in `ways-of-working.md`, so the hub does not depend on the cut part; shortening it belongs to the Agent Copywriting repository.
