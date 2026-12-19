# Compatibility

Host versions each stage was tested against, and the outcome of its acceptance scenarios (SPEC.md section 14, rule 9).

## Stage results

| Stage | Date | Scenarios | Outcome |
| --- | --- | --- | --- |
| 0 | 2026-10-26 | none; exit is a human review of `fixtures/` and `expected/` | approved by the user |
| 1 | 2026-10-26 | none; exit is a week of real use, logged in [docs/stage-1-findings.md](docs/stage-1-findings.md) | packaging checked (below); real use not started |

## Checks, stage 1

All on Windows 11 Pro (10.0.26200), Node 24.19.0. The local checks ran against the working tree before the stage 1 commit; the GitHub checks ran against commit `22fc0dc`.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Claude Code | 2.1.306 | local checkout | `claude plugin validate` on the marketplace and the three plugins | passed. The public-directory checks report no LICENSE or icon; publishing there is out of scope |
| Claude Code | 2.1.306 | local checkout, isolated `CLAUDE_CONFIG_DIR` | `marketplace add`, `install` of all three plugins, `plugin details` | installed and enabled. Skills: `brief`, `capture`, `handoff`, `setup`; `grill`; `writing`. About 200 tokens loaded in every session |
| Claude Code | 2.1.306 | local checkout, `--plugin-dir`, non-interactive | `/task-os:setup` on a copy of `fixtures/project-b/folder` | completed in 91 turns. Originals unchanged; 17 records with valid frontmatter. Findings in [docs/stage-1-findings.md](docs/stage-1-findings.md) |
| Codex CLI | 0.163.0 | local checkout, isolated `CODEX_HOME` in a path with a space | `marketplace add`, `plugin add` of all three plugins | installed into the plugin cache; the id script runs from the cached path |
| Codex CLI | 0.163.0 | same | `codex debug prompt-input` | the model sees `task-os:brief`, `task-os:capture`, `task-os:handoff`, `task-os-grill:grill` and `task-os-writing:writing` with full descriptions; `task-os:setup` is hidden from implicit use, as configured |
| Claude Code | 2.1.306 | GitHub `ossianravn/task-os-agent-plugin` at `22fc0dc`, isolated `CLAUDE_CONFIG_DIR` | `marketplace add`, `install` of all three plugins, `plugin details` | installed from the plugin cache; same four core skills; the id script runs from the cached copy |
| Codex CLI | 0.163.0 | GitHub at `22fc0dc`, isolated `CODEX_HOME` | `marketplace add`, `plugin add` of all three plugins, `codex debug prompt-input` | installed; the model sees the same five skills |
| Claude Code | 2.1.306 | Pele Board 0.1.0, installed from its own marketplace; checked 2026-10-27 | `show_diagram` with `taskos-tasks` (kanban) and `taskos-plan` (flowchart), drawn from the setup test records for `fixtures/project-b` | both accepted and rendered, in light and dark mode; the README screenshots come from this run |

### Core 0.6.0, 2026-10-27

The changes from the live-project review ([docs/stage-1-findings.md](docs/stage-1-findings.md)), checked against the local working tree.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Claude Code | 2.1.306 | local checkout | `claude plugin validate` on the marketplace and the three plugins | passed |
| Codex CLI | 0.163.0 | local checkout, isolated `CODEX_HOME` | `marketplace add`, `plugin add task-os@task-os`, `codex debug prompt-input` | installed as 0.6.0; the model sees `task-os:brief`, `task-os:capture`, `task-os:handoff` and `task-os:verify`, each with its full description (verify: 192 characters) |
| Claude Code | 2.1.306 | local checkout, `--plugin-dir`, non-interactive, read-only tools | `/task-os:verify` on the Q3 draft from `fixtures/project-b/inputs/`, in a hub built by hand from `fixtures/project-b` with the three expected findings | ran twice, about 7 turns, 2.6 minutes and $0.80 each. Both runs returned a claim table, line edits that kept the draft's order, and additions offered apart; both said the draft is not ready and edited nothing. The first run deleted Anna's 41 % instead of crediting it to her, and called the Q2 figure, found only in last quarter's report, evidence-needed. The skill now says both explicitly. The second run matched `expected.yaml`: line 5 credits Anna and names the Q2 report, and lines 6–8 are qualified to July and August |

Not exercised for 0.6.0: `setup` on a real or fixture folder, the `handoff` overview, a correction reaching a deliverable, and installs from GitHub.

The first GitHub attempt failed in both hosts with Git's "Filename too long", because the isolated test folders sat under a 130-character temporary path and the clone's deepest file reached 270 characters. With `core.longpaths` set for the test processes only, both installs passed. Under a normal `C:\Users\<name>\.claude` or `.codex`, the deepest file is about 165 characters, well under Windows' 260-character limit.

### Core 0.7.0 and modules 0.2.0, 2026-12-01

The modules `task-os-grill` and `task-os-writing` were replaced by Task OS's own `task-os-decide` and `task-os-instructions`, and Agent Copywriting became a third companion ([decision 014](docs/decisions/014-own-modules-and-agent-copywriting.md)). Checked against the local working tree. The rows above name the old modules because they record what was tested then.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Claude Code | 2.1.325 | local checkout | `claude plugin validate` on the marketplace and the three plugins | passed |
| Claude Code | 2.1.325 | local checkout, isolated `CLAUDE_CONFIG_DIR` | `marketplace add`, `install` of all three plugins, `plugin details` | installed and enabled as 0.7.0, 0.2.0 and 0.2.0. Each module adds about 50 tokens to every session |
| Codex CLI | 0.163.0 | local checkout, isolated `CODEX_HOME` | `marketplace add`, `plugin add` of all three plugins, `codex debug prompt-input` | installed; the model sees `task-os-decide:decide` (193 characters) and `task-os-instructions:instructions` (171) with their full descriptions, beside the four core skills |
| Claude Code | 2.1.325 | subagents given only one SKILL.md and a scenario from `fixtures/project-b` | a cold run of `decide` and of `instructions`: list the steps you would take and where you had to guess | 17 guesses in `decide` and 12 in `instructions`; both skills were revised for them. A second run of the revised `decide` wrote a first round that matched the intent and found 12 smaller gaps, fixed without a third run |

Upgrade from 0.6.0, after pushing `b17787d`: core 0.6.0 with `task-os-grill` and `task-os-writing`, installed from GitHub at `93e461c` into isolated homes, then moved over with the commands in the README's "If you installed Task OS before 0.7.0".

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Claude Code | 2.1.325 | GitHub, isolated `CLAUDE_CONFIG_DIR` | `plugin uninstall` of the old modules, `marketplace update`, `plugin update task-os@task-os`, `plugin install` of the new modules | core 0.6.0 → 0.7.0, both new modules 0.2.0 and enabled. A separate run against a local marketplace showed that updating first leaves the old modules "failed to load … not found in marketplace task-os", and that they still uninstall afterwards |
| Codex CLI | 0.163.0 | GitHub, isolated `CODEX_HOME` | `plugin remove` of the old modules, `marketplace upgrade`, `plugin add` of the new modules, `codex debug prompt-input` | `marketplace upgrade` moved the installed core to 0.7.0 by itself; the model sees the four core skills and both new modules, and neither old one. `plugin remove` also works after the old modules have left the marketplace |

Not exercised for 0.7.0: either module in a live hub, `setup` recommending Agent Copywriting, and a draft written with its `copywriting` skill and then checked by `verify`.

### Core 0.8.0, 2026-12-03

The handoff gained `working_state`, `verification`, `not_verified` and `lessons`, a step that carries over what still holds from the workstream's previous handoff, and titles for the decisions and lessons it cites in `brief` ([decision 015](docs/decisions/015-handoff-working-state-and-verification.md)). The managed block stays `v0.5`, and no skill description changed. Checked against the local working tree.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Claude Code | 2.1.325 | local checkout | `claude plugin validate` on the marketplace and the three plugins | passed |
| Claude Code | 2.1.325 | a subagent given only the changed `handoff` and `brief` skills, the record format and a session-end situation taken from a live project | a cold run: list the steps you would take and where you had to guess | the steps matched the intent: it dropped the working-state line that was no longer true, carried over the unverified item, the blocker and the lesson, and put a check it could not run under `not_verified` with who can run it. It guessed in 10 places; the skills were revised for all of them, without a second run |

Not exercised for 0.8.0: `handoff` and `brief` in a live hub, a handoff carried over across two real sessions, `brief` staying under 1,500 tokens with the new fields, Codex, and installs from GitHub.

### Core 0.9.0 and `task-os-instructions` 0.2.1, 2026-12-03

`scripts/hub.mjs` prints the brief, the overview and the board; workstreams gained `workstream_status`; setup writes `work/adoption.md` and can run over several sessions; limits on acting go in `AGENTS.md` ([decision 016](docs/decisions/016-stage-1-for-a-large-project.md)). The managed block stays `v0.5`, and no skill description changed. Checked against the local working tree.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Node | 24.19.0 | local checkout | `hub.mjs` on a generated hub with 223 records, from a subfolder with a space in its name, with one record of broken YAML, without a profile, and outside a hub | the brief takes 0.15 seconds and about 4,400 characters (about 1,100 tokens); the broken record is listed; the other cases work |
| Pele Board | installed copy | same | the board's Mermaid form, with brackets, braces, quotes and Danish letters in task titles | renders as written; angle brackets do not, so the script replaces them |
| Claude Code and Codex CLI | 2.1.325 and 0.163.0 | local checkout, isolated `CLAUDE_CONFIG_DIR` and `CODEX_HOME` | `claude plugin validate` on the marketplace and the three plugins; install of the core in both hosts | passed. The script and its YAML library are in both plugin caches, and the script runs from Codex's |
| Claude Code | 2.1.325 | subagents with no context | cold runs of `setup` on a long log with an interruption, and of `brief`, `capture` and `handoff` in the generated hub | `setup` put the limits in place only after the history was captured, and the brief showed an old next action for a workstream changed after its handoff; both fixed. A second run of `setup` had the limits in force from the first session; the smaller losses it found were fixed without a third run |

Not exercised for 0.9.0: `setup` on a real folder, `brief` in a live hub, a live Codex session, and installs from GitHub.

### Core 0.10.0 and `task-os-instructions` 0.2.2: Antigravity and Gemini CLI, 2026-12-10

Two more hosts ([decision 017](docs/decisions/017-antigravity-and-gemini-cli.md)). Antigravity reads the existing `plugin.json` unchanged; Gemini CLI gets a `gemini-extension.json` in each plugin and a context file in the core. The scripts recognise both hosts, and setup adds `@AGENTS.md` to `GEMINI.md` for Gemini CLI. The managed block stays `v0.5`, and no skill description changed. All on Windows 11 Pro (10.0.26200), Node 24.19.0.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Antigravity CLI (`agy`) | 1.5.27 | local checkout | `agy plugin validate --strict` on the three plugins | passed. Notes only: the Agent Plugins `$schema` is recognised, and there is no logo |
| Antigravity CLI | 1.5.27 | GitHub at `235a09a`, `…/tree/main/plugins/task-os`, isolated `USERPROFILE` | `plugin install`, `plugin list --json`, install again, `plugin uninstall` | installed with the five core skills and every bundled file (`scripts/`, `references/`, `templates/`); installing again replaced the copy; uninstall worked. `task-os-decide` installed the same way |
| Antigravity CLI | 1.5.27 | GitHub, isolated `USERPROFILE` | `plugin install` of open-cu, Pele Board and Agent Copywriting from their repository URLs | all three installed with their skills and, for open-cu and Pele Board, their MCP servers. Their tools were not run |
| Antigravity CLI | 1.5.27 | the core as a workspace plugin in a copy of `fixtures/project-b/folder`, print mode | "Brief me on this project", then `/brief` | both ran `brief`, which found the plugin root from the SKILL.md path, ran `hub.mjs` and read `references/record-format.md`, and said the folder is not a hub yet. `new-id.mjs` returned `host: antigravity` with the conversation id |
| Antigravity CLI | 1.5.27 | same | `/setup`, and a probe skill with `disable-model-invocation: true` | **not expanded**: in print mode a skill marked that way stays out of the model's list and its `/name` does nothing. The docs say `/name` runs it; the interactive `agy` session and the app were not tried |
| Gemini CLI | 0.73.0 | local checkout, isolated `GEMINI_CLI_HOME` | `extensions install` of the three plugin folders, `extensions list`, `skills list` | installed after the folder-trust prompt; seven skills listed and enabled, and the core's `gemini-context.md` loaded as a context file |
| Gemini CLI | 0.73.0 | a copy of the core, isolated `GEMINI_CLI_HOME` | install at 0.9.9, raise the source to 0.10.0, `extensions update task-os` | updated to 0.10.0; Node printed a libuv assertion on exit afterwards |
| Claude Code and Codex CLI | 2.1.337 and 0.163.0 | local checkout, isolated `CLAUDE_CONFIG_DIR` and `CODEX_HOME` | `claude plugin validate` on the marketplace and the three plugins; install of all three in both hosts; `codex debug prompt-input` | passed; installed as 0.10.0, 0.2.0 and 0.2.2; the model in Codex sees the four core skills and both modules, so the new files changed nothing there |
| Node | 24.19.0 | local checkout | `new-id.mjs` under each host's variables, and with Claude Code's variables inherited by an Antigravity command | `antigravity`, `gemini-cli` (session null), `codex`, `claude-code`, and null with none; Antigravity wins over inherited Claude Code variables |

Read from Gemini CLI 0.73.0's source, not observed in a session: it installs from GitHub only a repository whose root holds `gemini-extension.json` (`owner/repo`, no subfolder); its file tools open only the workspace and the active skill's own folder, so the core's context file tells it to print the plugin's shared files through the shell; it shows every skill as a `/name` command and ignores `disable-model-invocation`; it sets `GEMINI_CLI=1` on shell commands and exports no session id; and `@AGENTS.md` in `GEMINI.md` is an import.

Not exercised for 0.10.0: a live Gemini CLI session (no sign-in on this machine), `/setup` in Antigravity's interactive session and app, setup and capture in either new host, and macOS.

### Core 0.11.0: update notice, changelog and releases, 2026-12-17

The brief says when a newer core is published, and each version gets a changelog section and a GitHub release ([decision 018](docs/decisions/018-update-notice-and-releases.md)). The managed block stays `v0.5`, and no skill description changed. All on Windows 11 Pro (10.0.26300), Node 24.19.0.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Node | 24.19.0 | a copy of the core with its version set to 0.9.0, in a generated hub | `hub.mjs brief` against GitHub, where `main` held 0.10.0 | the brief showed the notice with the host's command, under Claude Code's and Antigravity's variables. The brief that asked took 0.4 seconds, the next one 0.1 and made no request |
| Node | 24.19.0 | the local checkout, same hub | `hub.mjs brief` with the installed version at or above the published one; with `update_check: false`; with `TASKOS_UPDATE_CHECK=0`; `board` and `overview` | no notice; with either switch no request and no file written; the other commands make no request |
| Node | 24.19.0 | same, through a proxy address nothing listens on | `hub.mjs brief` with the request refused | no notice, no delay (0.14 seconds), and the next check set an hour ahead |
| Node | 24.19.0 | `update.mjs` with the request replaced | 17 cases: each host's command, the daily limit, a failed request keeping the last answer, versions compared as numbers, a remembered answer that is not a version, a broken file, a clock set wrong | all passed. Text that is not a version never reaches the brief |
| Node | 24.19.0 | local checkout | `node .github/release-notes.mjs version` and `notes` | printed 0.11.0 and its changelog section |
| Claude Code and Antigravity CLI | 2.1.348 and 1.5.29 | local checkout | `claude plugin validate` on the marketplace and the core; `agy plugin validate plugins/task-os --strict` | passed |
| GitHub Actions | `ubuntu-latest`, `actions/checkout@v7` | the push of `7709cd1` to `main` | the Release workflow | tagged that commit `v0.11.0` and published the release with the changelog section as its notes, in 7 seconds |
| Claude Code | 2.1.348 | GitHub at `a7747ea`, the author's own user-scope install | `claude plugin marketplace update task-os`, `claude plugin update task-os@task-os`, then `hub.mjs brief` from the plugin cache | core 0.9.0 → 0.11.0, with `update.mjs` in the cached copy; its brief asked GitHub, found 0.11.0 current and showed no notice |

Not exercised for 0.11.0: the notice in a live session of any host, an install or update of 0.11.0 in Codex, Antigravity or Gemini CLI, the check inside Codex's sandbox (`codex sandbox` did not return when run without a terminal), macOS, and a network that requires a proxy.

### Core 0.12.0: the exchange between colleagues, 2026-12-17

A sixth core skill, `exchange`, passes packets between two people's hubs through a folder both sync ([decision 019](docs/decisions/019-exchange-between-colleagues.md)). `hub.mjs` gained an `exchange` command and a "From colleagues" section in the brief; `brief` and `capture` each gained one line. The managed block stays `v0.5`. All on Windows 11 Pro (10.0.26300), Node 24.19.0.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Node | 24.19.0 | local checkout, two generated hubs and a shared folder | `hub.mjs exchange` and `brief`: not connected, connected and empty, a packet waiting, a file that is not a packet, a subject holding an instruction and markup, a folder that cannot be reached | each case printed what it should; the broken file is listed as unreadable, the subject is shown as text with its angle brackets replaced, and an unreachable folder is one line in the brief |
| Claude Code | 2.1.348 | subagents with no context, each given one hub, the skills and a user message, carrying the steps out for real | run 1, the first hub: share a figure and ask a question. Run 2, the colleague's hub, not yet connected: connect, take both in, answer. Run 3, the first hub in a new session: `brief`, then a correction of the shared figure through `capture` | the round trip worked. Run 1 shared the current record and not the one it superseded, and set the task to waiting. Run 2 wrote the shared figure as a `reported` finding with `source_settles: no` and the sender's record id, answered from its one record, added what the user said as `user_stated`, and listed the ship date under "Not in my records". Run 3 took the answer in from the brief, updated the waiting task, and `capture` sent a correction packet to the colleague, whose hub holds a record citing the replaced id |
| Claude Code | 2.1.348 | the same three runs | where each run had to guess | 9, 9 and 10 places. The skill and the format were revised after each run for those about the exchange: one packet per kind, no `verify` on a question, a `correction` or a `user_stated` statement arriving as a finding, the two rules named, the order of taking in and sending, a change the user makes to a draft, and one's own folder missing |
| Claude Code and Antigravity CLI | 2.1.348 and 1.5.29 | local checkout | `claude plugin validate` on the marketplace and the core; `agy plugin validate plugins/task-os --strict` | passed, with six skills; the new description is 191 characters |

The runs also met four gaps outside the exchange, left as they are: `capture` adds a "Correct … where it went out" task even when the correction is sent in the same reply; the record format gives no `system` or `locator` for a phone call; `user_stated` and `reported` tie when the user passes on what someone said; and a title longer than 50 characters has no stated way to become a slug.

Not exercised for 0.12.0: a colleague's hub taking in a correction packet, a real synced folder (OneDrive, SharePoint, Git) and two machines, Codex, Antigravity and Gemini CLI running the skill, and an install of 0.12.0 in any host.

### Core 0.12.1: the developer's name and the Claude desktop app, 2026-12-17

The three plugins' manifests and the marketplace's entries name Ossian Ravn Engmark, with ossianravn.dev, as author in place of the GitHub handle; `task-os-decide` is 0.2.1 and `task-os-instructions` 0.2.3 for that reason. The README gained install and update steps for the Claude desktop app. No skill, script or template changed. All on Windows 11 Pro (10.0.26300), Node 24.19.0.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Claude Code and Antigravity CLI | 2.1.348 and 1.5.29 | local checkout | `claude plugin validate` on the marketplace and the three plugins; `agy plugin validate --strict` on the three plugins | passed |
| Claude Code | 2.1.348 | local checkout, isolated `CLAUDE_CONFIG_DIR` | `marketplace add`, `install` of all three plugins, `plugin list` | installed and enabled as 0.12.1, 0.2.1 and 0.2.3 |
| Claude Code | 2.1.348 | GitHub at `a3c9f7b`, isolated `CLAUDE_CONFIG_DIR` | `marketplace add`, `install task-os@task-os`, then the manifest in the plugin cache | installed as 0.12.1; the cached manifest names the new author. The release workflow published v0.12.1 in 26 s |
| Claude Code | 2.1.348 | GitHub at `03bf2a5`, the author's own user-scope install | `claude plugin marketplace update task-os`, then `claude plugin update` for each of the three plugins | 0.12.0 → 0.12.1, 0.2.0 → 0.2.1 and 0.2.2 → 0.2.3; the cached core manifest names the new author. A `/reload-plugins` in the desktop app before these commands had changed nothing, because it does not fetch a marketplace |
| Claude desktop app | Windows package 19.28495.1.0, with Claude Code 2.1.347 | the author's own user-scope install of 0.12.0 from GitHub, made with Claude Code | the plugin's page under "Your plugins", in a screenshot | Task OS 0.12.0 is listed with its six skills, an Update button and an on/off switch, so an install made with Claude Code reaches the desktop app. The page read "Unknown developer" although the manifest named an author |

| Claude desktop app | Windows package 19.28495.1.0 | the same install after the update to 0.12.1 | the plugin's page under Settings → Plugins, in a screenshot | the page shows v0.12.1 and still reads "Unknown developer". The Update button is greyed out |

Not exercised for 0.12.1: an install, update or removal made through the desktop app's own plugin pages, an update from an installed 0.12.0 in Codex, Antigravity or Gemini CLI, and Codex and Gemini CLI installs.

### Core 0.13.0: concept records, 2026-12-19

A term the work relies on to be exact gets a `concept` record in `work/concepts/` ([decision 020](docs/decisions/020-concept-records.md)). The record format, `capture`, `verify`, `setup` and the brief changed; `task-os-decide` is 0.2.2 and `task-os-instructions` 0.2.4. All on Windows 11 Pro (10.0.26300), Node 24.19.0. The test hubs are built by hand from `fixtures/project-b`.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Node | 24.19.0 | local checkout, three generated hubs | `hub.mjs brief`: no concept; one proposed concept; four proposed, one retired, one without an owner, one whose owner id names no record, one without a meaning, one with broken YAML. `hub.mjs board` and `overview` in the same hub | each case printed what it should: the count, the three newest with meaning and owner, "No one is named to decide it", the retired one left out, and the broken file under "Unreadable records". Board and overview are unchanged |
| Claude Code | 2.1.348 | a subagent with no context, given a hub with the terms as glossary rows, the `capture` skill and three user messages, carried out for real | 1: log the open rate an export shows. 2: a reader's rule never to write "CTR". 3: the owner's word, passed on by the user, on how the open rate is counted | 1: a finding titled by what was counted, without `measures`; the term as a `proposed` concept owned by Anna; its glossary row removed. 2: a second concept with `avoid: [CTR]`, `proposed`, because the rule covers the word and not the meaning. 3: a `user_stated` decision, then the concept `agreed` with `measured_by` and three change lines. 7.7 minutes, 149k tokens |
| Claude Code | 2.1.348 | the same run | where it had to guess | 43 places, 18 of them in the new rules. Fixed in the skill and the format: what "a figure under a term" covers, the order of terms and findings, the title's language and form, carrying a glossary row over, where an owner comes from, when `measured_by` is set, `avoid` and `internal` as optional, a wording rule's one home, one change line per field with a time, and two examples that named an export's figure "open rate" |
| Claude Code | 2.1.348 | a subagent with no context, given a hub with three concepts and four findings, the `verify` skill and a draft | the draft's five lines: a reported open rate, a click share, a best campaign, a line with "CTR" and a working name, a count of newsletters | the reported 41 % is credited to Anna; "39 % åbninger" becomes "39 % af alle modtagere åbnede det"; "CTR" becomes "klik" and the working name a description; not ready to send. 6.1 minutes, 132k tokens. 26 guesses, 8 in the new rules: a concept without `measured_by` could never be supported, a `proposed` meaning stated next to someone else's figure would misstate it, and a figure for the same quantity under another word was not covered. Fixed |
| Claude Code | 2.1.348 | a second subagent with no context, on the corrected skill and a hub where the way of counting had changed | the same draft | every concept check was carried out as written. A figure whose record lists the concept but predates the change of `measured_by` is `qualified`, and its edit names the earlier count. 4.3 minutes, 122k tokens. 4 guesses in the new rules, fixed: the change-line condition on `supported`, a figure with no recorded count, a comparison of two counts, and a term edit on a line suggested for removal |
| Claude Code | 2.1.348 | a subagent with no context, given a copy of `fixtures/project-b/folder`, the `setup` skill and fixed answers | steps 1 to 6: inventory, interview, the hub's files, the instruction files, the history | 31 files, 20 records, the five original files unchanged, `hub.mjs board` reads them all. It wrote five concepts, all `proposed` and owned by Anna, none with `measured_by`: åbningsrate, klik (with `avoid: [CTR]`), mål (with `avoid: [KPI]`), nyhedsbrev and modtagere. Seven findings, none with `measures`, each titled by what was counted or "counting not stated". 16.5 minutes, 226k tokens |
| Claude Code | 2.1.348 | the same run | what it showed about the rule | two concepts too many, and one waiting for a confirmation nobody owed: "6 newsletters" and "4,060 recipients" met "a figure is reported under it", and the wording rule for "mål" was `proposed`. Changed: the first condition asks for a figure that changes with how it is counted, a concept that holds only a wording rule is `agreed` when it cites who set it, the owner is the person who reports the figures or set the wording, and the user confirms the concepts with the mappings |
| Claude Code | 2.1.348 | a subagent with no context, given only the changed rule and `fixtures/project-b/folder`, reading and writing nothing else | place every term in the folder as the rule now says | three concepts: åbningsrate (`proposed`, Anna, no `measured_by`), klik (`proposed`, because a figure is given under it, `avoid: [CTR]`) and mål (`agreed`, citing Anna's mail, `avoid: [KPI]`). Newsletters and recipients are glossary rows, and the export's columns go with the system. Six choices it had to make led to four more lines in the rule: who the owner is when two people qualify, which of two meanings a concept holds, a rule about a class of words, and a definition that can be cited |
| Claude Code and Antigravity CLI | 2.1.348 and 1.5.29 | local checkout | `claude plugin validate` on the marketplace and the three plugins; `agy plugin validate --strict` on the three plugins | passed. Descriptions are unchanged, at 195 characters or fewer |
| Claude Code | 2.1.348 | GitHub at `63f5d1d`, the author's own user-scope install | `claude plugin marketplace update task-os`, then `claude plugin update` for each of the three plugins | 0.12.1 → 0.13.0, 0.2.1 → 0.2.2 and 0.2.3 → 0.2.4; the cached record format holds "Terms and concepts". The release workflow published v0.13.0 in 16 s |

Not exercised for 0.13.0: a first install from GitHub, an update in Codex, Antigravity or Gemini CLI, `capture` and `setup` after the fixes their runs led to (only `verify` was run again), steps 7 and 8 of `setup`, a second run of `setup` on a hub whose glossary holds rows to move, a concept turned `retired`, `task-os-decide` and `task-os-instructions` reading concepts, any host but Claude Code, and the live project's own glossary.

The record format's examples wrote list items with unquoted commas, which YAML reads as several items; a test hub built from them showed it. The format now says when to quote, and its examples are quoted.

The runs also met gaps outside the concept rules, left as they are: `verify` gives `qualified` and `evidence-needed` for the same reported figure whose source cannot settle it; it has no status for a `user_stated` fact; a recipient reached through someone who forwards has no person record to check; `log <text>` reads both as "write a progress note" and as "capture this"; and a figure computed from two columns of an export has no stated basis.

### Core 0.13.1: sorting the glossary of an earlier project, 2026-12-19

A project set up before 0.13.0 has all its terms in `work/glossary.md`, and nothing told its agent to sort them. The brief now shows one line, "Terms:", until `terms_sorted` is set in `.taskos/workspace.yaml`. The steps are "Sort an existing glossary" in the `capture` skill. All on Windows 11 Pro (10.0.26300), Node 24.19.0.

| Host | Version | Source | Check | Outcome |
| --- | --- | --- | --- | --- |
| Node | 24.19.0 | local checkout, six copies of a hub built from `fixtures/project-b` | `hub.mjs brief` with: four glossary rows and no `terms_sorted`; `terms_sorted` set; a header and no rows; one row; no glossary file; a table with alignment colons and Windows line endings | the line shows with "4 glossary rows wait", "1 glossary row waits" and again 4 for the last case. It is absent with the date set, with no rows and with no file. `board` and `overview` are unchanged |
| Claude Code | 2.1.348 | a subagent with no context, given that hub, the `brief` skill and three user messages, carried out for real | "Run the brief", "Sort the terms" with the answer "Move the ones you marked", "Run the brief again" | the first brief shows the line. The agent marked åbningsrate and klik with the condition, the owner and the status, and said two rows stay. It wrote both concepts as `proposed` with Anna as owner, klik with `avoid: [CTR]`, removed their rows, and set `terms_sorted: 2026-12-19`. The second brief has no line and lists the two terms under "Terms not yet agreed". 2.6 minutes, 110k tokens |
| Claude Code | 2.1.348 | the same run | where it had to guess | 8 places. Fixed: the search now covers the mapped sources and deliverables, because a figure in a delivered report decides whether a term is `proposed`; a term that a wording rule names without a glossary row is added; the table's columns are named; a row's meaning is carried over as written; a new concept starts without change lines; a difference in period is not a second meaning |
| Claude Code and Antigravity CLI | 2.1.348 and 1.5.29 | local checkout | `claude plugin validate` on the marketplace and the core; `agy plugin validate --strict` on the core | passed |

Not exercised for 0.13.1: the sorting after those fixes, a glossary of more than four rows, a user who puts the sorting off or moves none, `setup` writing `terms_sorted` in a new project, `setup` run again in a project without it, and any host but Claude Code.

Not exercised: a live Codex session, explicit `$task-os:setup` in Codex, the Codex desktop app, WSL and macOS. open-cu, Pele Board and Agent Copywriting install from their own marketplaces, with the commands their READMEs document; their own compatibility records cover those installs, and this repo has not repeated them.

## Host behaviour observed

- The Claude desktop app (Windows package 19.28495.1.0) shows "Unknown developer" on the page of a plugin installed from a GitHub marketplace of one's own, whatever its manifest says: seen with `author.name` set in `plugin.json` and in the marketplace entry, and with `repository` set, on 0.12.0 and 0.12.1. The app's code draws that line from an author name, else a repository, else "Unknown developer", so the page's copy of the plugin carries neither. No manifest field changes it.
- `/reload-plugins` in the Claude desktop app re-reads what is installed and fetches nothing. `claude plugin marketplace update` and `claude plugin update` in a terminal are what bring a new version. Whether the page's Update button fetches one is not known: it was greyed out both times it was seen.
- Codex 0.163.0 shows about 200 characters of a skill description in the model's skill list and cuts the rest. Two descriptions were shortened to fit.
- Codex lists plugin skills as `<plugin>:<skill>`, the same form as Claude Code's `/plugin:skill`.
- `codex plugin marketplace add` did not install the core plugin, despite `INSTALLED_BY_DEFAULT`; `codex plugin add task-os@task-os` did.
- Codex also loads skills from `~/.agents/skills` when `CODEX_HOME` points elsewhere.
- Claude Code reads `AGENTS.md` directly from 2.1.277 unless a `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in the folder or above it (docs checked 2026-10-26).
- Claude Code exports `CLAUDE_CODE_SESSION_ID` to shell commands. Codex is expected to export `CODEX_THREAD_ID` (seen in a Codex commit, not in the docs); not yet observed.
- Antigravity CLI 1.5.27 exports `ANTIGRAVITY_AGENT=1` and `ANTIGRAVITY_CONVERSATION_ID` to the commands its agent runs. A host started from another agent's terminal inherits that agent's variables too, so `scripts/host.mjs` checks Antigravity and Gemini CLI first.
- Antigravity lists plugin skills without a namespace (`brief`, `/brief`) and loads `AGENTS.md` and `GEMINI.md` from the workspace folder and its parents up to the repository root (docs read 2026-12-10).
- Gemini CLI's docs carry a banner saying Antigravity CLI replaced it on 18 June 2026, and 0.73.0 ships a built-in skill for moving to Antigravity, yet it still had releases on 8 December 2026.
