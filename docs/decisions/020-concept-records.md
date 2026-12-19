# 020 — A term the work relies on gets a record of its own

On 2026-12-19 the user asked what Unity Catalog's ontology prototype could improve in Task OS. We read four things:

- The `ontology` branch of `unitycatalog/unitycatalog` at commit `b71d00c`, including its server code and its demo.
- The documentation at unitycatalog.io.
- Version 0.2 of the Open Knowledge Format (OKF), which the prototype plans to import and export.
- The glossary of a live project that has run Task OS since 3 December 2026. The client is not named.

## What a glossary row cannot hold

`work/glossary.md` gives each term one row: the term, its aliases and its meaning. That is enough for a word and its translation. The live project's glossary showed three kinds of term that need more.

- **A term that figures are reported under.** One row held the meaning of a target figure and a note that this meaning was the user's own proposal. The same row held a second figure that the organisation had counted another way. The rule for counting a lead stood in three files: the instruction file, the glossary and a system record.
- **A term with a wording rule.** Four rows ended with a rule such as "never call them …" or "do not use the name in text for others". `verify` reads the communication documents and the person records. It does not read the glossary, so these rules reached a draft only when the agent remembered them.
- **A term whose meaning someone else decides.** One row said what an abbreviation "probably" stands for. Nothing listed it as open, and nothing named who could confirm it.

The fixture `project-b` has the first kind. Anna reports an open rate of 41 %. Her export counts opens against all recipients. No record says which count the board means, or who decides it.

## A concept record

A term gets a concept record when one of these holds:

- A figure is given under it that changes with how it is counted: a rate, a target, a number of leads.
- Text for others must use a set word for it, or avoid one.
- Someone other than the user decides what it means.
- Two sources use it with different meanings.

A plain count of things, such as newsletters sent, makes no concept. Every other term stays a row in `work/glossary.md`. A term is in one of the two places. When a term gets a concept record, `capture` removes its row.

A concept is the file `work/concepts/<slug>.md`. It is edited in place, like a person or a system record. After the common frontmatter it has these fields:

```yaml
type: concept
title: Åbningsrate                 # the term as text for others writes it
meaning: Unique opens as a share of the mails a campaign delivered
aliases: [open rate]               # other names, abbreviations, other-language forms
concept_status: proposed           # proposed | agreed | retired
owner: <person id>                 # who decides what the term means; here Anna
avoid: [OR]                        # optional: names for it that text for others never uses
internal: false                    # optional; true marks our working name, which text for others describes instead
measured_by:                       # only for a term that figures are reported under
  system: <system id>              # the one system that counts it; here Mailchimp
  method: Unique opens divided by delivered mails, per campaign
  leave_out: ["Bounced mails, because they were never delivered"]
replaced_by: <concept id>          # optional, when retired
source_refs: [mail:<message-id>]   # where the meaning comes from
```

The body holds the definition in full, and the query or formula when there is one.

- **`concept_status`** says whose meaning this is.
  - `proposed`: the meaning is ours, or our reading of someone's word, and the owner has not confirmed it.
  - `agreed`: the people who use the term mean this. It is their own stated meaning, or the owner confirmed ours. `source_refs` cites where.
  - `retired`: the term is out of use. The record stays for the records that name it.
  - A concept that exists only for a wording rule is `agreed` when it cites the person who set the rule. It holds no meaning to confirm.
- **`measured_by`** is the one approved way to count the term: the system, the method and what the count leaves out.
- **`measures`** is a new field on findings and corrections. It lists the concepts whose `measured_by` the record's figures follow. A figure counted another way stays out of `measures`, and the record's title names what was counted. The link is set when the record is written, because findings are never edited.

## What reads a concept

- **`capture`** writes the concept when one of the four conditions appears, and edits it when the term changes.
  - An agent may write a `proposed` concept. It sets `agreed` only when it can cite the owner's confirmation or the organisation's own definition.
  - Before it records a figure under a concept, it reads `measured_by`. The finding lists the concept in `measures` only when the figure is counted that way.
  - A change to the meaning or the count of an `agreed` concept is first a `decision` that names who decided. The concept then cites that decision.
- **`verify`** checks three more things in a draft.
  - A figure about a concept that has `measured_by` is `supported` only when its finding lists the concept in `measures`. A figure counted another way, or under an earlier `measured_by`, is `qualified`, and the line edit names how it was counted.
  - A statement that rests on a `proposed` concept is `qualified`. The line edit states the meaning in the sentence. When the figure there was counted another way, the edit names that count. A figure whose count no record gives is credited to its source.
  - A word under `avoid`, or the title of an `internal` concept, gets a line edit.
- **`brief`** lists the `proposed` concepts: how many, and the three newest with their owners.
- **`recall`**, from stage 2, expands a query with the aliases of concepts as it does with glossary aliases.

In `project-b` this gives the `proposed` concept "Åbningsrate", owned by Anna. The export's 37.8 % is counted against all recipients, so the finding behind it leaves the concept out of `measures`. `verify` then asks the draft to name that count. The brief lists the term until Anna says which count the board uses.

## Ideas taken from Unity Ontology and OKF

- **Two layers, and a move from one to the other.** Unity keeps synced "snippets" apart from curated "pages", and a snippet can be promoted to a page. Here the glossary row is the light layer and the concept record is the curated one.
- **An agent drafts; a person's word publishes.** Unity's agent tool creates a draft page and never publishes it. Here an agent writes `proposed`, and `agreed` needs a cited confirmation.
- **Synonyms are a field of their own**, searched with the title.
- **Meaning apart from computation.** Unity keeps what a concept means on a page and how it is computed in a metric view. OKF keeps one approved computation per figure, as a file that the metric links to. Here both are on one record, in `meaning` and `measured_by`.

Task OS keeps three things that the prototype lacks. A page there is edited in place with no history. A promoted page keeps no link to its snippet. Two pages may share a synonym. A concept gets history lines from stage 2 and cites its sources, and the core refuses a term that already names another concept.

## Ideas ruled out

- **A record for every term.** A translation pair such as "kvartal" and "quarter" would become a file that holds only aliases.
- **Classes, properties and relationships, with RDF and OWL import and export.** They model an organisation's data. Task OS records are about one project's work, and [decision 013](013-task-history-and-messages.md) keeps them out of a graph database.
- **A program that proves the approved count ran.** OKF's "attester" compares the query that ran with the approved one. That needs a query receipt from every system. Here the agent judges the count once, at capture, and `verify` reads the link.
- **Filtering what each reader may see.** Unity hides a snippet from a reader who cannot read its tables. A hub has one person.
- **Replacing learned knowledge on each sync.** Records are never replaced.

## What the user approved

The user approved the design on 2026-12-19, with three consequences named to them:

- Terms have two homes: the glossary for plain words, concept records for exact ones.
- A draft that uses a `proposed` concept gets a line edit each time, until the owner agrees.
- In a hub with history, a figure under a new concept is `qualified` until it is captured again.

## Staging

Stage 1, in core 0.13.0:

- `references/record-format.md` gains the concept type and `measures`.
- `capture`, `verify` and the brief script follow the section "What reads a concept". `setup` writes a concept for each term that meets one of the four conditions.
- A concept has no history lines yet. The skills add a dated line to the end of its body for each change to `meaning`, `concept_status` or `measured_by`, and `verify` reads the newest one for `measured_by`.
- When the user is the owner, or passes the owner's word on, `capture` first writes a `decision`, and the concept cites it.
- Existing hubs keep their glossary. `capture` moves a row to a concept when one of the four conditions appears. A rerun of `setup` proposes the rows to move. No action is needed on update.

Stage 2:

- The core validates the concept type and appends history lines for its tracked fields.
- The core refuses a concept whose title or alias already names another concept, and an `agreed` concept without a source. `lint` reports a term that is both a concept and a glossary row.
- `claims` returns, for each figure that a draft states under a concept, the concept's status, whether the finding lists the concept in `measures`, and whether the finding is older than the concept's newest change to `measured_by`.
- `merge` accepts two concepts.
- Acceptance scenario 13 covers the open rate in `project-b`.

Before stage 2 starts, `fixtures/project-b/expected/expected.yaml` needs the expected concept and the expected `verify` results for it, written and reviewed before any agent runs.

## What the first runs changed

Four agents with no context carried out `capture`, `verify` (twice) and `setup` on hubs built from `project-b`, before the release. Three results changed the design as first drafted:

- **`setup` wrote five concepts for a project with five source files.** It read "a figure is reported under it" to cover "6 newsletters" and "4,060 recipients". The first condition now asks for a figure that changes with how it is counted, and a plain count makes no concept.
- **A wording rule waited for a confirmation that nobody owed.** "Write mål, never KPI" became a `proposed` concept. A concept that holds only a wording rule is now `agreed` when it cites who set the rule.
- **A concept without `measured_by` could never support a figure.** `verify` now applies the `measures` check only to a concept that has `measured_by`.

[COMPATIBILITY.md](../../COMPATIBILITY.md), under "Core 0.13.0", has each run and its outcome.

## Known gaps

- **`method` is prose.** Two agents can read it differently. A query file cited in `source_refs` narrows it.
- **Older findings have no `measures` link.** A figure captured before its concept existed stays unlinked, so `verify` classes it as `qualified` until the figure is read again and captured as a new finding.
- **Whether a count follows the method is the agent's judgment at capture.** The core checks the link, not the count.
- **A concept does not travel in an exchange packet.** A colleague receives the findings, and their own hub defines the term.
- **OKF has a version 0.3** in a new repository. It was not read for this record.
