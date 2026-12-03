---
name: handoff
description: Write this session's Task OS handoff - goal, state, evidence, decisions, blockers, next action. Use without being asked when work in a Task OS hub stops or the user signs off, or when asked.
---

# Task OS handoff

Leave the next session, in either host, enough to continue every workstream this session worked on without the user restating anything. Write the records as [the record format](../../references/record-format.md) says. `<plugin>` is the plugin root, two folders above this skill's folder.

1. Find the hub: the nearest `.taskos/workspace.yaml` at or above the working directory. If there is none, say so and stop.
2. Save what is unsaved first: anything from this session not yet in a record goes through the Task OS `capture` skill, so the handoff can cite ids. That includes each approach that worked or failed in a way the next session would otherwise repeat, as a `lesson` that says what was tried and why it failed or worked. The procedure that works for one system goes in that system's record, and the lesson points there.
3. List the workstreams this session worked on, from the work it did. Each one gets its own handoff, with its `workstream_id`. A workstream where the session only captured a fact gets none: `capture` has already updated its task or its `state`.
4. Run `node "<plugin>/scripts/new-id.mjs" <count>` for the ids, time, host and session. For each workstream, search `work/records/` for a handoff with this `recorded_by.session` and this `workstream_id`. If one exists, replace it in place, keeping its `id` and `created_at`. Otherwise write a new one.
5. For each workstream, read its newest handoff as it stands, whether this session or an earlier one wrote it. Check each line of its `working_state`, `not_verified` and `blockers`, and each lesson under its `lessons`, against what is true now. Carry over each one that still holds and that the work ahead in this workstream still needs, reworded where that keeps it true. Drop a line that is no longer true or is settled. Before you drop a `working_state` line that names unfinished work, such as a branch, check that the work is merged, saved elsewhere or given up on the user's word. The next brief shows only the newest handoff, so a line you do not carry over is not seen again.
6. Fill every field. Leave out `working_state`, `verification`, `not_verified` or `lessons` only when it would be empty. Write each date as a date, because "Monday" and "tomorrow" are read on another day.
   - `goal`: the outcome being worked toward, in one sentence.
   - `state`: what is true now, one line per fact, each with its record ids.
   - `working_state`: what the next session must find or recreate and no record holds, one line each: the repository, branch and revision, with any uncommitted or unpushed changes and whose or what they are, such as build output that is never committed; the document or dataset being worked on; what was left running or stopped; temporary state. Read it from the system now (for code, `git status` and the current revision), because the session's memory of it is often a few steps old.
   - `verification`: each check this session ran or relied on, one line each: the check or command, its result, and the revision or circumstances it applies to.
   - `not_verified`: what was built or changed but not checked, and each check that could not be run, with what or who would check it. A check that passed before a later change to the same thing belongs here.
   - `evidence`: ids of the records and evidence this session relied on.
   - `decisions`: ids of the decisions made or confirmed.
   - `lessons`: ids of the lessons from step 2 and of those carried over in step 5.
   - `artifacts`: workspace-relative paths of files created or changed, such as drafts. Work in a folder outside the hub is named in `working_state`.
   - `blockers`: what stops progress, and who can unblock it.
   - `next_action`: the one next step, concrete enough to start without asking. Every further step is a task, with its `outcome` and `depends_on`.
   - `rationale`: why that step comes next.
7. Set the `state` and `next_action` of each workstream you handed off to match its handoff, with `updated_at`. Then rewrite `work/views/overview.md` from the records, as "The overview" in the record format says: every workstream that is not done with its newest handoff's next action, the active and waiting tasks, and the broken routes.
8. Follow "Decisions on instructions" in `work/ways-of-working.md` for the project's own log. When the user kept a rule to log each session, append a dated entry to the mapped legacy log. When they kept a status section true, such as "Now", rewrite only that section from the overview. Change nothing else in the file.
9. When the Pele Board's `show_diagram` tool is available, draw `taskos-plan` from the handoff of the workstream worked on last, and `taskos-tasks`, as [the project board reference](../../references/project-board.md) says.
10. Reply with one line per workstream: its handoff's path and next action. Add each of its `not_verified` lines, so the user sees what is unchecked.

Done when every workstream the session worked on has a handoff with each field filled or left out as step 6 allows, every line carried over was checked against the present state, and `work/views/overview.md` is rewritten.
