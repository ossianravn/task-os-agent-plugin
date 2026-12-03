# 015 — The handoff carries working state, verification and lessons

A live project that is about to move to Task OS writes its handoffs with a general handoff skill: one `HANDOFF.md` per project, rewritten each time, with sections for the goal, current progress, what worked, what didn't work, and next steps. Held against that file, a Task OS handoff loses three things that have no record of their own. Three choices settle it.

First, the handoff gains three optional fields. `working_state` holds what the next session must find or recreate: the branch and revision, uncommitted changes and whose they are, what was left running. `verification` holds each check with its result and the revision it applies to, and `not_verified` holds what was changed but not checked. They belong to the moment, so they sit on the handoff and not in a record that would have to be corrected an hour later. A hub without code leaves them out.

Second, the handoff cites the lessons the next step rests on, in `lessons`, and `handoff` captures approaches that worked or failed as `lesson` records before it writes. Because every session writes a new handoff and `brief` shows only the newest, `handoff` reads the workstream's previous handoff and carries over the working state, unverified items, blockers and lessons that still hold. Without that, an unchecked item is seen once and then never again. `brief` writes the title of each decision and lesson the handoff cites, so the handoff reads cold.

Third, the rest of that file's format is not copied. Decisions are records, how to resume a system lives in its system record, and further next steps are tasks with an `outcome` and `depends_on`; the handoff keeps one `next_action`. A handoff that repeated them would become the place everything collects again: the project's handoff file was archived at 186 KB after two months.

In a hub the general skill and the Task OS `handoff` skill both answer a request for a handoff. The general skill gets a line that sends the agent to the Task OS skill there. That line lives in the user's own skill, outside this repository.

`brief` stays under 1,500 tokens. A handoff with long `working_state` and `verification` lists can press on that limit; the week of use should show whether it needs raising.
