# 018 — The brief says when to update, and each version gets a release

On 2026-12-17 the user asked for the plugin to check for updates, because people who install Task OS otherwise stay on the version they installed until someone tells them. The same day they asked for GitHub releases and a changelog, so it is clear what changed.

## What the hosts do themselves

Read from each host's docs and source on 2026-12-17, not all observed:

- **Claude Code** updates a third-party marketplace only when the user turns auto-update on for it; a marketplace cannot turn it on. On the author's own machine Claude Code still ran core 0.9.0 a week after 0.10.0 was pushed.
- **Codex** compares each Git marketplace with its remote at startup and reinstalls on a new commit. This is in its source, not its docs, and was not observed here.
- **Gemini CLI** shows a notice at startup, but for an extension installed from a folder it compares with that folder, so a clone must be pulled first.
- **Antigravity** has no update command for a plugin installed from a URL; installing again replaces the copy.

So three of four hosts leave the user unaware, and none says what changed.

## The check runs in the brief

`scripts/update.mjs`, called by `scripts/hub.mjs brief`. Every session in a hub starts with the brief, in every host, and the script already knows the host, so the notice carries that host's own command.

- **What it compares.** The installed `plugin.json` with `plugins/task-os/plugin.json` on `main`, fetched from `raw.githubusercontent.com`. That is the file each host's update command installs from, so the notice cannot name a version the user cannot get. GitHub's releases API was not used: without a sign-in it allows 60 requests an hour per address, which an office behind one address could use up.
- **How often.** Once a day per hub. The answer and the time of the next check are kept in `.taskos/local/update-check.json`, which is inside the workspace, so a sandbox that only allows writes there can keep it, and which the hub's `.gitignore` already covers. A failed request is tried again after an hour. The request is capped at 1.5 seconds; a brief that makes it took 0.4 seconds here, and one that does not takes 0.1.
- **What reaches the agent.** The brief's output goes straight into the agent's context, so only a version number matching `digits.digits.digits` is taken from the response, and from the remembered answer. Every word of the notice is written in the script.
- **Notify, do not install.** A new version changes how the agent behaves in the middle of a project, and 0.7.0 needed the user to remove two modules first. The brief skill tells the agent to run the commands only when the user asks.
- **Privacy.** The request downloads one public file and sends nothing about the project; GitHub sees the address it came from. Until now the plugin made no request at all, so the README says so under "Your files stay yours", and there are two switches: `update_check: false` in `.taskos/workspace.yaml` for a project, and `TASKOS_UPDATE_CHECK=0` for a machine.

A session-start hook in each host was considered and left out. It would need four formats, would run in every folder instead of only in hubs, and Codex asks the user to trust a plugin's hook again whenever its script changes.

## Releases follow main

`CHANGELOG.md` has one section per core version, written for users: what changed and what to do after updating. `.github/workflows/release.yml` runs on every push to `main`: when the core's version has no release, it tags that commit `v<version>` and publishes the changelog section as the release notes, through `.github/release-notes.mjs`. It fails when the section is missing or the core's three manifests disagree.

The check reads `main` and the release is made from `main` by the same push, so the two cannot name different versions. The notice links to the releases page, not to one tag, so the link works in the minute before the workflow finishes and for a user who is several versions behind.

## Known gaps

- **Modules.** The notice follows the core's version. `task-os-decide` and `task-os-instructions` have their own, and the script cannot read an installed module's version the same way in every host. A change to a module alone gives no notice; ship it with a core version when users need to hear of it.
- **Users on 0.10.0 or earlier** have no check and must be told once more.
- **Codex's default sandbox** blocks network access for the commands the agent runs, so the check finds nothing there. Codex's own startup upgrade covers it, if it works as its source reads.
- **A proxy.** Node's `fetch` uses a proxy from the environment only when `NODE_USE_ENV_PROXY=1` is set, so behind a required proxy the check stays silent.
