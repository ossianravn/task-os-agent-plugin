---
name: decide
description: Settle open choices with the user in short rounds, each answer saved as a Task OS decision. Use when a Task OS workstream starts, during setup, or when the user wants to decide things together.
---

# Task OS decide

Find what is still open in a piece of work, settle with the user what only they can settle, and save every answer before the next round. Write records through the Task OS `capture` skill, so they follow its format.

In setup, the Task OS `setup` skill owns the questions and writes the answers. Use section 2 for its interview and skip the other sections.

## 1. Gather what is open

1. Find the hub: the nearest `.taskos/workspace.yaml` at or above the working directory. If there is none, say so, suggest the Task OS `setup` skill, and stop.
2. Read the workstream file, the records in `work/records/` with its `workstream_id`, the sources those records cite, its tasks, `work/glossary.md`, the concepts in `work/concepts/`, the communication documents mapped in `.taskos/workspace.yaml`, and the person records of everyone involved. When the workstream has no file yet, have `capture` create it first.
3. List each open item and sort it. Split an item that is partly settled, and sort only its open part. A `proposed` concept that the workstream's records or drafts use is an open item: its `owner` decides it, and a concept without an owner is "Unclear who decides".
   - **Already settled**: the workstream's `outcome` or a decision record says it, or the person who decides that matter decided or asked for it in a mail, ticket or other source. Capture a decision found in a source as a `decision` with `basis: reported` that cites it. A settled item stays settled unless the user reopens it; when a new fact conflicts with it, put "Reopen <item>?" in the round.
   - **A fact**: the folder, the records, a mapped source or a system can answer it. Look it up and capture it as a finding. When you cannot find it, put it to the user, or "Shall I ask <name>?" when another person would know. A fact that points to an answer goes into a choice's recommendation; the choice stays the user's or the decider's.
   - **The user's choice**: the user decides this matter, by `authority: decides` in their person record and what its body says they decide, or because it concerns only their own work.
   - **Someone else's choice**: another person decides this matter, read the same way. Put "Shall I ask <name>?" in the round. On yes, draft the question in `work/drafts/` and add a task that waits on them.
   - **Unclear who decides**: the records name no one for this matter, or two people's records both claim it. Put "Who decides <matter>?" in the round.
4. Order the choices: a choice whose answer changes or removes other choices comes before them. When two choices settle each other, such as which months to cover and whether to wait for missing data, ask them as one.

Done when every open item is sorted, and each fact is looked up, still being looked up, or put to the user.

## 2. Ask in rounds

1. Open the first round with what you sorted as already settled, so the user can reopen any of it, then the facts that bear on the choices. One line each, with its source.
2. Ask every item whose earlier choices are settled, at most five in a round: choices, facts you could not find, and "Reopen", "Shall I ask" and "Who decides" items. The rest wait for a later round. A choice that depends on a fact still missing can go in the same round when its options say what happens either way. While a lookup is still running, ask the items that do not depend on it.
3. Write each item in this form, numbered across the session:

   ```
   **3. <what it settles>**
   <the question, with the options>
   Recommended: <option>, because <reason, naming the file or record it rests on, or "my judgment" when none does>
   ```

   Word the recommendation so that "yes" accepts it. For "Shall I ask", recommend whether to ask and what to propose. A fact you could not find gets your best lead in place of a recommendation.
4. Let the user answer the round in one line, such as "3 yes, 4 B, 5 later". Ask again in the next round for any item the reply leaves out.

## 3. Save after each reply

Before the next round, save every answer through the Task OS `capture` skill:

- A settled choice: a `decision` with `basis: user_stated`. Its body names who decided, the options considered and the records the recommendation rested on.
- A fact the user states, in an answer or along the way: a `finding` with `basis: user_stated`. Judge `source_settles` as for any source: when the user is passing on a figure from a report or a colleague, set `partly` or `no` and name that source in `settled_by`.
- An answer to "Who decides <matter>?": a line in that person's record saying they decide it. Their choice then joins the next round, as the user's own or as "Shall I ask".
- A new project term: a row in `work/glossary.md`, or a concept when `capture` calls for one.
- The meaning or the count of a term the user decides: the `decision`, then the concept as `agreed`, citing it.
- A new owner, deadline or next step: the task it belongs to, created through `capture` when there is none.
- The workstream's `state`: what is now settled, with the ids of the decision records, and what is still open.

An answer of "later" or "don't know" keeps the item open. Note in the workstream's `state` who or what would settle it.

## 4. Finish

Stop when every open choice is either settled or waits on a person, a date or a source named in the workstream's `state`. Show the user, one line each, the choices settled in this session and those still open, with who or what settles each open one.

Done when the user has confirmed that list, every settled choice is a `decision` record, every open one stands in the workstream's `state` or in a task, and the reply ends with `capture`'s line on what was saved.
