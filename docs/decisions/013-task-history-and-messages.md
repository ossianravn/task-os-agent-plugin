# 013 — Tasks keep their history, and messages become records

Stage 2 makes the records answer "what happened with this task: who said what to whom, when, and what changed". On 2026-11-05 we compared the stage 2 plan with five memory systems by reading their source code:

- neo4j-labs/agent-memory 0.8.0
- Graphiti 0.31.2
- Basic Memory 1.0.0
- Mem0 2.2.1
- Cognee 1.6.6

Each of them loses detail when it writes:

- **neo4j agent-memory** drops a near-duplicate fact, or overwrites it with no history. A near-duplicate has the same subject and predicate and 95% similar wording.
- **Graphiti** paraphrases facts, and lets a model decide which earlier facts a new one retires.
- **Basic Memory** rewrites a superseded decision in place.
- **Mem0** keeps only its rewritten memory, not what was said.
- **Cognee** merges entities by lowercased name.

None of them has an equivalent of `source_settles`.

## The architecture stays

Stage 2 keeps its architecture: markdown is canonical, the core writes records without a model in the path, and SQLite is a derived index.

A graph database would add a server, a Python stack and, in its default setups, a model API key. Its hosted options would send project data off the machine, against section 12. And it would close none of the gaps below, because they are gaps in what is recorded, not in where it is stored.

## What the plan lacked

The comparison showed what the plan lacked for following a task over time:

- Tasks, people, systems and workstreams were edited in place. A moved deadline or a new owner left no trace.
- `recall --as-of` could not rebuild those records as they stood on a date, because the index holds current content only and setup creates no git repository.
- Mail was indexed as text, with no sender, recipients or thread.
- Links from a record to its task were optional.
- A correction could only say the earlier record was wrong, not that it had been true and then changed.
- The user's OK for a change outside the folder was required but never saved.

None of the five systems models project communication either. At most they hold chat turns between a user and an assistant. So these six parts are designed here:

1. **History.** Tasks, workstreams, people and systems end with a `## History` section. On every change to a tracked field, the core appends a line with the time, the field, the old and new values, why, who, and the source. `lint` checks that each tracked field's current value matches its newest history line, so a hand edit that skipped the core shows up.
2. **Messages.** A `message` record holds one piece of communication, in either direction. It records the channel, sender, recipients, time and thread, what it replies to, the tasks it concerns, and what it asks and promises, quoting the passages the work needs.
   - The index reads the headers of mapped `.eml` files without a model, and joins them to message records by Message-ID.
   - Person records gain `addresses`, so a sender resolves to a person.
3. **Changed or wrong.**
   - A `correction` still means the earlier record was wrong, and it still reaches the deliverables that carried that record.
   - Any other claim record that lists an earlier one under `supersedes` means the earlier record changed. The earlier record held until the new record's `valid_from`, and nothing is drafted to anyone.
   - `recall --as-of` answers what was true on a date, as the records now know it. `--known-at` answers what the records said on that date.
4. **Links.** `progress`, `decision`, `message` and `approval` records name the tasks and workstreams they concern in `concerns`.
   - The core refuses to write one of them without that field.
   - `lint` lists those whose list is empty.
5. **Decisions and approvals.**
   - A decision names who decided, the options considered and the records it relied on.
   - An `approval` record saves each OK the user gives for a change outside the folder: who gave it, for exactly what, and where.
6. **Timeline.** `taskos timeline <id>` returns everything about a task, workstream, person or thread, in time order.
   - It includes the record's history and the messages, decisions, findings, approvals, progress and handoffs that concern it. It also includes the corrections that reach it.
   - It follows links up to `--depth`.
   - `views build` writes a timeline for each open task to `work/views/tasks/`.

## Ideas taken from the systems, and ideas ruled out

Three ideas are taken from the systems:

- Validity time, from Graphiti.
- Merges that copy every link and keep the merged record, so a merge can be undone, from neo4j agent-memory.
- When embeddings arrive after the first release, a local model with no API key. Basic Memory shows this works with sqlite-vec and a small local model.

Four are ruled out:

- A model in the write path.
- Merging records because their wording is similar.
- A model retiring facts without the user.
- Confidence scores in place of `basis`.

## Staging

Stage 2 gets parts 1, 2, 4, 5 and 6, with acceptance scenario 11.

Stage 3 gets part 3, alongside the supersession work it extends, with undoable merges and scenario 12.

Before stage 2 starts, `fixtures/project-b/expected/expected.yaml` needs the expected timeline for T-1, written and reviewed before any agent runs.

Stage 1 stays as pushed. During the week of real use, record in `docs/stage-1-findings.md` every question about what happened that the records could not answer. Those entries test this decision.
