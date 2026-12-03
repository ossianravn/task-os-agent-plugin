# 016 — Stage 1 for a project with a long history

A live project about to move to Task OS would start with about 220 records, eight open workstreams and a 939-line log. Read against core 0.8.0, four things would have made its first week hard. Four choices settle them, all in stage 1, so the week of use can test them.

First, a script reads the records. `scripts/hub.mjs` prints the startup brief, writes `work/views/overview.md` and prints the board's Mermaid, so no skill opens every file. Printing every record's frontmatter instead would have cost about 90,000 characters at 220 records, three times what Claude Code shows of one command's output, and it would grow every day. The script keeps nothing on disk, so stage 2's index replaces it. It reads YAML with js-yaml 4.3.2, copied into `scripts/vendor/` with its MIT licence, because agents write records by hand and a home-made parser would misread them without saying so. A record it cannot read is listed in the brief.

Second, a workstream has a `workstream_status`: `active`, `waiting`, `parked` or `done`. Until now "not done" had to be read out of free text, and nothing decided which five workstreams the brief showed. A workstream written before this field counts as `active`, and the brief asks the agent to set it.

Third, setup accounts for the old files in `work/adoption.md`, one row per part of the log, an old handoff file and the memory notes. Setup works through the rows one at a time and is not done while one is `open`, so a long log can be taken over several sessions, and the user can see where each part went. The list is kept by hand, so it sits beside the records and not in `work/views/`, whose files are generated.

Fourth, limits on what the agent may do go in `AGENTS.md`, outside the managed block. `work/ways-of-working.md` is read only before writing to someone, and a list that only `brief` prints is gone after the conversation is compacted or when `brief` does not run. `AGENTS.md` loads in every session in both hosts. A session started in a code folder outside the hub loads neither, until stage 2 attaches that folder.
