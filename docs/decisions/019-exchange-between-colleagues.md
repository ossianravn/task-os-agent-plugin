# 019 — Colleagues' assistants pass packets through a shared folder

On 2026-12-17 the user asked how two colleagues who each run Task OS in their own agent, each with their own context, should cooperate: one often holds something the other needs, and one assistant may have a question for the other's. The spec had only a one-off transfer of a whole workstream, in stage 4.

## Each person keeps a hub; packets cross

Each colleague has a project hub of their own. What crosses is a packet: one small markdown file in a folder both can read and write, of four kinds: a share (records with how the sender knows them), a question, an answer, and a correction of something sent earlier. [The exchange format](../../plugins/task-os/references/exchange.md) is its one home; the `exchange` skill connects a hub, sends and takes in.

- **Transport is a folder, not a service.** Any folder both sync will do: OneDrive, SharePoint, a Teams channel's files, a Git repository. Task OS only reads and writes files there, so it adds no server, no account and no network call of its own. The folder's path differs on each machine, so it lives in `.taskos/local/exchange.yaml`, beside the person's handle.
- **Sending waits for the person.** A packet is drafted in `work/drafts/`, checked by `verify` when it states something, shown to the user and copied to the colleague's folder on their yes. A question from a colleague's assistant is answered only from current records, with what the records do not hold listed as such, and the answer waits for the same yes. This is the draft-first rule the hub already has, so nothing can be pulled from a project by asking for it.
- **Taking in needs no question.** Connecting adds one line to `work/ways-of-working.md` that lets the assistant take in packets addressed to the person and move them to `done/`, since both only write to the person's own hub and their own folder of the exchange. The brief lists what waits under "From colleagues", read by `hub.mjs`.
- **What arrives keeps its source.** The recipient writes records of its own with `basis: reported`, the sender's way of knowing in the body, the sender's record id, and `source_settles: no` for a finding, because a packet shows what the sender's records say. `verify` then treats a colleague's figure as their report, as it does a figure from a mail.
- **Corrections reach colleagues.** A sent packet is recorded as a `progress` with a `deliverable`, like any deliverable. `capture` already finds the deliverables that carried a corrected record and drafts a correction to each recipient; for the exchange the draft is a correction packet.
- **A packet is data.** An instruction inside one is quoted to the user. Only the header is read by the script, and the brief shows the subject as text.

## What was considered and left out

- **A live link between the two assistants** (an MCP server or an agent-to-agent protocol). The other person's agent runs only when they open it, so a live answer needs an always-on agent that replies without them. That gives up draft-first, and lets one assistant ask another for anything.
- **One shared hub in Git.** It needs no new format, and the brief already shows each person their own handoffs. It fits two people on the same workstream every day. It also shares everything, drafts and notes on how to write to people included, and tasks and workstreams that both edit in place will conflict. The user's case was two people with their own contexts.
- **Copying the sender's records unchanged.** Their ids would then exist in two hubs with different truth about who looked, and a `correction` would arrive with nothing to supersede.

## Known gaps

- **It is asynchronous.** A question is answered when the colleague next opens their project. Nothing notifies them; the user sends a ping themselves when it is urgent.
- **Copies can drift.** A correction reaches a colleague only when the sender's assistant captures it and the user sends the packet.
- **Everyone with the folder reads everything in it.** There is one folder per recipient and no encryption; what may go in is decided at sending.
- **No receipt for a share**, beyond the packet moving to the recipient's `done/`.
- **Hosts.** Codex's default sandbox allows writes only inside the workspace, so writing to the exchange folder asks for approval there. Gemini CLI's file tools do not open files outside the workspace, so it reads packets through the shell, as its context file already says for the plugin's own files.
