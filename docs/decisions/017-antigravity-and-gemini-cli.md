# 017 — Antigravity and Gemini CLI as hosts

On 2026-12-10 the user asked for Task OS to work in Gemini CLI and Antigravity as well as Claude Code and Codex. The two Google hosts need different amounts of work, and the plan keeps the existing layout: one folder per plugin under `plugins/`, shared files at the core's root ([decision 007](007-shared-plugin-resources.md)).

## Antigravity: no new package

Antigravity (the app and its `agy` command, 1.5.27) reads a plugin's root `plugin.json`, accepts the Agent Plugins `$schema` the Codex manifest already declares, and installs from a repository subfolder: `agy plugin install https://github.com/ossianravn/task-os-agent-plugin/tree/main/plugins/task-os`. It copies the whole plugin folder, loads `AGENTS.md` from the workspace and its parents, and shows the agent each SKILL.md's path, so `<plugin>` resolves as it does in the other hosts. Nothing in the package changed for it. It has no marketplace file of ours to read: Antigravity's own `marketplace.json` wants a URL per plugin, and the subfolder URL does the same job.

## Gemini CLI: a manifest per plugin, installed from a clone

Gemini CLI 0.73.0 needs `gemini-extension.json` at the extension's root and installs from GitHub only a repository whose root is the extension. Moving the core to the repository root would change every Claude Code and Codex install path, so each plugin folder gets its own `gemini-extension.json` and the README installs from a clone with `gemini extensions install ./task-os-agent-plugin/plugins/task-os`. Updates are `git pull` and `gemini extensions update`. A GitHub release whose single asset is the core would allow a one-line install, but it carries one plugin per release and adds a release step to every version, so it waits until someone asks for it.

Two Gemini CLI behaviours needed adapting:

- **It reads `GEMINI.md`, not `AGENTS.md`.** Setup appends `@AGENTS.md` to `GEMINI.md` when the user works in Gemini CLI, the same import it already writes to `CLAUDE.md` for Claude Code. Antigravity reads both files and treats the import as a path, so it does no harm there.
- **Its file tools open only the workspace and the active skill's folder**, while the core skills read `references/` and `templates/` at the plugin root. The core's `gemini-extension.json` names a one-paragraph context file, `gemini-context.md`, that tells the agent to print those files through the shell. It loads only in Gemini CLI, so the shared skills stay host-neutral.

## Hosts in the records

`recorded_by.host` and a route's `host` gain `antigravity` and `gemini-cli`. `scripts/host.mjs` replaces the line each script repeated: it checks Antigravity's `ANTIGRAVITY_CONVERSATION_ID`, then Gemini CLI's `GEMINI_CLI`, then Codex, then Claude Code, because an agent started from another agent's terminal inherits that agent's variables. Gemini CLI exports no session id, and the record format already says to mint one then.

## Companions

open-cu, Pele Board and Agent Copywriting install in Antigravity from their repository URLs, checked here; their own READMEs do not yet say so. None has a `gemini-extension.json`, so setup tells Gemini CLI users they are not available there yet.

## Known gap

`setup` carries `disable-model-invocation: true`, so only the user starts it. In `agy -p`, a skill marked that way is left out of the model's list and `/setup` does not expand. Antigravity's docs say `/name` runs such a skill; the interactive session and the app are untested. If `/setup` fails there too, dropping the flag would fix Antigravity at the cost of letting Claude Code start setup by itself; Codex keeps its own `allow_implicit_invocation: false` either way.
