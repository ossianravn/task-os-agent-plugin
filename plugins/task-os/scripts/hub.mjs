#!/usr/bin/env node
// Shows a Task OS hub's state from its records, so the skills do not have to open every file.
// Run it in the hub folder or any folder below it:
//   node hub.mjs brief               the startup brief
//   node hub.mjs brief <workstream>  that workstream's newest handoff in full; <workstream> is its file name without .md
//   node hub.mjs board               the tasks by status, as the Mermaid for the `taskos-tasks` diagram
//   node hub.mjs overview            rewrites work/views/overview.md and prints its path
//   node hub.mjs exchange            the folder shared with colleagues and the packets waiting in it for this person
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import yaml from './vendor/js-yaml.mjs';
import { host } from './host.mjs';
import { updateNotice } from './update.mjs';

const RECORD_FOLDERS = ['records', 'tasks', 'workstreams', 'people', 'systems', 'concepts', 'evidence'];
const HANDOFF_FIELDS = ['goal', 'state', 'working_state', 'verification', 'not_verified', 'evidence', 'decisions',
  'lessons', 'artifacts', 'blockers', 'next_action', 'rationale'];
const ID = /[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi;
const CLOSED = ['parked', 'done'];

const [command = 'brief', argument] = process.argv.slice(2);
const hub = findHub(process.cwd());
if (!hub) fail('This folder is not in a Task OS hub. The Task OS `setup` skill makes it one.');

const workspace = readYaml(join(hub, '.taskos/workspace.yaml'));
const me = existsSync(join(hub, '.taskos/local/profile.yaml')) ? readYaml(join(hub, '.taskos/local/profile.yaml')).person : null;
// Started here so the request, on the one brief a day that makes it, is under way while the records are read.
const update = command === 'brief' && !argument ? updateNotice({ hub, host, off: workspace.update_check === false }) : null;

const unreadable = [];
const records = RECORD_FOLDERS.flatMap(readFolder);
const byId = new Map(records.map((record) => [record.id, record]));
const superseded = new Set(records.flatMap((record) => list(record.supersedes)));
const ofType = (type) => records.filter((record) => record.type === type);
const time = (record) => Date.parse(record.updated_at ?? record.created_at) || 0;
const newestFirst = (a, b) => time(b) - time(a);

const handoffs = new Map();
for (const handoff of ofType('handoff').sort(newestFirst)) {
  if (me && handoff.recorded_by?.person !== me) continue;
  if (!handoffs.has(handoff.workstream_id)) handoffs.set(handoff.workstream_id, handoff);
}
const statusOf = (workstream) => workstream.workstream_status ?? 'active';
const workstreams = ofType('workstream').sort((a, b) =>
  rank(statusOf(a), ['active', 'waiting', 'parked', 'done']) - rank(statusOf(b), ['active', 'waiting', 'parked', 'done'])
  || time(latest(b)) - time(latest(a)));
const today = day(new Date().toISOString());
const soon = day(new Date(Date.now() + 7 * 86_400_000).toISOString());
const dueSoon = (task) => task.due && String(task.due) <= soon;
const openTasks = ofType('task').filter((task) => ['active', 'waiting'].includes(task.task_status)).sort((a, b) =>
  Number(!dueSoon(a)) - Number(!dueSoon(b))
  || (dueSoon(a) ? String(a.due).localeCompare(String(b.due)) : 0)
  || rank(a.task_status, ['active', 'waiting']) - rank(b.task_status, ['active', 'waiting'])
  || newestFirst(a, b));

const commands = { brief, board, overview, exchange };
if (!commands[command]) fail(`Unknown command "${command}". Use brief, board, overview or exchange.`);
const updateLine = await update;
console.log(commands[command](argument));

function brief(slug) {
  if (slug) {
    const workstream = workstreams.find((item) => basename(item.path, '.md') === slug);
    if (!workstream) return `No workstream "${slug}" in work/workstreams/.`;
    const handoff = handoffs.get(workstream.id);
    return handoff ? handoffText(handoff) : `"${workstream.title}" has no handoff yet. Its record: ${workstream.path}`;
  }
  const open = workstreams.filter((item) => !CLOSED.includes(statusOf(item)));
  const newest = [...handoffs.values()].sort(newestFirst)[0];
  const claims = records.filter((record) => ['candidate', 'disputed'].includes(record.knowledge_state) && !superseded.has(record.id))
    .sort(newestFirst);
  const proposed = ofType('concept').filter((concept) => concept.concept_status === 'proposed').sort(newestFirst);
  const inbox = existsSync(join(hub, 'work/inbox')) ? readdirSync(join(hub, 'work/inbox')).length : 0;
  const setupState = join(hub, '.taskos/local/setup-state.yaml');
  const unfinished = existsSync(setupState) && !readYaml(setupState).finished_at;
  return page([
    section(`# ${workspace.name}`, [...(unfinished ? ['Setup is not finished, so records may lack later corrections. Running the Task OS `setup` skill again continues it.'] : []), accessLine(), ...brokenRoutes(host).map((line) => `Broken: ${line}`), ...(updateLine ? [updateLine] : []), ...termsLine()]),
    section('## Workstreams', cut(open, 5, workstreamLine)),
    section('## Tasks', cut(openTasks, 10, taskLine)),
    section('## From colleagues', fromColleagues()),
    newest && handoffText(newest),
    section('## Open claims', claims.length ? [`${claims.length} open. Newest:`, ...claims.slice(0, 3).map((claim) => `- ${claim.title} (${claim.knowledge_state})`)] : []),
    section('## Terms not yet agreed', proposed.length ? [`${proposed.length} proposed. Newest:`, ...proposed.slice(0, 3).map(conceptLine)] : []),
    section('## Workstreams without a status', workstreams.filter((item) => !item.workstream_status).map((item) => `- ${item.path}`)),
    section('## Unreadable records', unreadable.map(({ path, cause }) => `- ${path}: ${cause}`)),
    `Inbox: ${inbox}\nWays of working: \`work/ways-of-working.md\`\nSearch the records before asserting anything about this project.`,
  ]);
}

function handoffText(handoff) {
  const workstream = byId.get(handoff.workstream_id)?.title ?? 'workstream unknown';
  const lines = HANDOFF_FIELDS.flatMap((field) => {
    const values = list(handoff[field]).map((value) => withTitles(text(value)));
    if (values.length === 0) return [];
    const label = `**${field.replaceAll('_', ' ')}**`;
    return values.length === 1 ? [`- ${label}: ${values[0]}`] : [`- ${label}:`, ...values.map((value) => `  - ${value}`)];
  });
  return [`## Handoff: ${workstream}, ${day(handoff.updated_at ?? handoff.created_at)} (${handoff.path})`, ...lines].join('\n');
}

function board() {
  const columns = { active: [], waiting: [], backlog: [], done: [] };
  for (const task of ofType('task').sort((a, b) => a.number - b.number)) columns[task.task_status]?.push(task);
  columns.done = columns.done.sort(newestFirst).slice(0, 5);
  const out = ['kanban'];
  for (const [status, tasks] of Object.entries(columns)) {
    if (tasks.length === 0) continue;
    out.push(`  ${status}[${status[0].toUpperCase()}${status.slice(1)}]`);
    for (const task of tasks) {
      const waitsOn = status === 'waiting' ? list(task.depends_on).map((id) => byId.get(id)).filter(Boolean) : [];
      const label = `T-${task.number} ${task.title}${waitsOn.length ? ` · waits on ${waitsOn.map((item) => (item.number ? `T-${item.number}` : item.title)).join(', ')}` : ''}`;
      const owner = text(byId.get(task.owner)?.title ?? '').split(' ')[0];
      const metadata = [owner && `assigned: '${plain(owner)}'`, task.external?.ref && `ticket: '${plain(task.external.ref)}'`].filter(Boolean);
      out.push(`    t${task.number}["${plain(label)}"]${metadata.length ? `@{ ${metadata.join(', ')} }` : ''}`);
    }
  }
  return out.length > 1 ? out.join('\n') : 'No tasks yet.';
}

function overview() {
  const backlog = ofType('task').filter((task) => task.task_status === 'backlog').length;
  const open = workstreams.filter((item) => statusOf(item) !== 'done');
  const used = open.map((item) => handoffs.get(item.id)?.id).filter(Boolean);
  const contents = page([
    `<!-- taskos:generated ${new Date().toISOString()} from ${used.join(', ') || 'no handoffs yet'} -->\n# ${workspace.name}: where things stand`,
    section('## Workstreams', open.map((item) => workstreamLine(item, 400))),
    section('## Tasks', [...openTasks.map((task) => taskLine(task, 400)), ...(backlog ? [`- ${backlog} more in the backlog.`] : [])]),
    section('## Broken routes', brokenRoutes(null).map((line) => `- ${line}`)),
  ]);
  const path = join(hub, 'work/views/overview.md');
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${contents}\n`);
  return 'work/views/overview.md';
}

// The exchange is a folder this person shares with colleagues who run Task OS in projects of their own
// (references/exchange.md). Its path is in .taskos/local/, because it differs on each machine.
function exchangeState() {
  const settings = join(hub, '.taskos/local/exchange.yaml');
  if (!existsSync(settings)) return null;
  let folder;
  let handle;
  try {
    ({ folder, handle } = yaml.load(readFileSync(settings, 'utf8'), { schema: yaml.CORE_SCHEMA }) ?? {});
  } catch (error) {
    return { problem: `\`.taskos/local/exchange.yaml\` cannot be read: ${error.reason ?? error.message}` };
  }
  if (!folder || !handle) return { problem: '`.taskos/local/exchange.yaml` needs `folder` and `handle`.' };
  if (!existsSync(folder)) return { problem: `The exchange folder cannot be reached: ${folder}` };
  const inbox = join(folder, `to-${handle}`);
  const packets = existsSync(inbox) ? readdirSync(inbox).filter((file) => file.endsWith('.md')).sort().map((file) => readPacket(inbox, file)) : [];
  const colleagues = readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('to-') && entry.name !== `to-${handle}`).map((entry) => entry.name.slice(3));
  return { folder, inbox, packets, colleagues };
}

// A packet is written by someone else's assistant, so only its header is read here and its words are shown as data.
function readPacket(folder, file) {
  const path = join(folder, file);
  try {
    const header = yaml.load(/^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(path, 'utf8'))?.[1] ?? '', { schema: yaml.CORE_SCHEMA });
    if (!header?.kind || !header.from) return { file, path, problem: 'no header with `kind` and `from`' };
    const sender = text(header.from.name ?? header.from.handle ?? 'sender not named');
    return { file, path, kind: text(header.kind), sender, subject: clip(plain(header.subject ?? 'no subject'), 120), re: header.re ? text(header.re) : null };
  } catch (error) {
    return { file, path, problem: error.reason ?? error.message };
  }
}

function fromColleagues() {
  const state = exchangeState();
  if (!state) return [];
  if (state.problem) return [state.problem];
  return state.packets.map((packet) => (packet.problem
    ? `- \`${packet.file}\` cannot be read: ${packet.problem}`
    : `- ${packet.kind} from ${packet.sender}: ${sentence(packet.subject)} (\`${packet.file}\`)`));
}

function exchange() {
  const state = exchangeState();
  if (!state) return 'No exchange is connected to this hub. The Task OS `exchange` skill connects one.';
  if (state.problem) return state.problem;
  return page([
    `Exchange folder: ${state.folder}\nYour folder: ${state.inbox}${existsSync(state.inbox) ? '' : ' (missing: create it, so colleagues can send to you)'}\nColleagues with a folder: ${state.colleagues.join(', ') || 'none yet'}`,
    section(`Waiting for you: ${state.packets.length}`, state.packets.map((packet) => (packet.problem
      ? `- ${packet.path} cannot be read: ${packet.problem}`
      : `- ${packet.path} | ${packet.kind} from ${packet.sender}${packet.re ? `, re ${packet.re}` : ''} | ${packet.subject}`))) || 'Waiting for you: 0',
  ]);
}

function workstreamLine(workstream, length = 160) {
  const status = statusOf(workstream) === 'active' ? '' : `, ${statusOf(workstream)}`;
  const newest = latest(workstream);
  const next = clip(withTitles(text(newest.next_action ?? workstream.next_action ?? 'not set')), length);
  const date = ` (${day(newest.updated_at ?? newest.created_at)})`;
  const state = clip(list(workstream.state).map((value) => withTitles(text(value))).join('; '), length);
  return `- **${workstream.title}** (\`${basename(workstream.path, '.md')}\`${status}): ${state ? `${sentence(state)} ` : ''}Next: ${sentence(next)}${date}`;
}

// A workstream changed after its last handoff, such as by a fact the user reported, is the newer of the two.
function latest(workstream) {
  const handoff = handoffs.get(workstream.id);
  return handoff && time(handoff) >= time(workstream) ? handoff : workstream;
}

function taskLine(task, length = 160) {
  const due = task.due ? `, due ${task.due}${String(task.due) < today ? ', overdue' : ''}` : '';
  const waitsOn = list(task.depends_on).map((id) => byId.get(id)).filter(Boolean).map((item) => (item.number ? `T-${item.number}` : item.title));
  const waiting = task.task_status === 'waiting' && waitsOn.length ? ` on ${waitsOn.join(', ')}` : '';
  const seen = task.external ? ` ${task.external.system} ${task.external.ref}: ${task.external.last_observed_status ?? 'status not seen'}${task.external.observed_at ? ` on ${day(task.external.observed_at)}` : ''}.` : '';
  return `- T-${task.number} ${task.title} (${task.task_status}${waiting}${due}): ${sentence(clip(withTitles(text(task.next_action ?? 'next step not set')), length))}${seen}`;
}

// A hub set up before concept records keeps every term in the glossary. Which rows are concepts is a judgment the
// user confirms, so the brief only offers the sorting, until `terms_sorted` in workspace.yaml says it was done.
function termsLine() {
  const glossary = join(hub, 'work/glossary.md');
  if (workspace.terms_sorted || !existsSync(glossary)) return [];
  const tableLines = readFileSync(glossary, 'utf8').split('\n').filter((line) => /^\s*\|/.test(line) && !/^[\s|:-]+$/.test(line));
  const rows = tableLines.length - 1;
  return rows > 0
    ? [`Terms: ${rows} glossary ${rows === 1 ? 'row waits' : 'rows wait'} to be sorted into plain terms and terms that figures depend on. Say "sort the terms" to go through them.`]
    : [];
}

// A proposed concept holds our reading of a term, so the line names who can confirm it.
function conceptLine(concept) {
  const owner = byId.get(concept.owner)?.title;
  const meaning = clip(text(concept.meaning ?? ''), 120);
  return `- **${text(concept.title)}**: ${meaning ? `${sentence(meaning)} ` : ''}${owner ? `${owner} decides.` : 'No one is named to decide it.'}`;
}

function accessLine() {
  const ways = { connector: [], on_screen: [], via_person: [] };
  for (const system of ofType('system')) {
    if (system.access === 'via_person') ways.via_person.push(`${system.title}${byId.get(system.supplied_by) ? ` (${byId.get(system.supplied_by).title})` : ''}`);
    for (const via of new Set(routesOf(system, host).map((route) => route.via))) ways[via]?.push(system.title);
  }
  const parts = [['connector', 'through a connector'], ['on_screen', 'on screen'], ['via_person', 'through someone else']]
    .filter(([via]) => ways[via].length).map(([via, label]) => `${label}: ${ways[via].join(', ')}`);
  return parts.length ? `Access${host ? ` from ${host}` : ''}: ${parts.join('; ')}.` : 'Access: no system reached yet.';
}

function brokenRoutes(onHost) {
  return ofType('system').flatMap((system) => routesOf(system, onHost).filter((route) => route.state === 'broken').map((route) =>
    `${system.title} in ${route.host}, through ${route.tool}: ${text(route.note ?? 'no note')} (${route.checked_at ?? 'date not recorded'}).`));
}

function routesOf(system, onHost) {
  return system.access === 'direct' ? list(system.routes).filter((route) => !onHost || route.host === onHost) : [];
}

function readFolder(folder) {
  const root = join(hub, 'work', folder);
  if (!existsSync(root)) return [];
  return readdirSync(root, { recursive: true }).filter((file) => file.endsWith('.md')).flatMap((file) => {
    const path = `work/${folder}/${file.replaceAll('\\', '/')}`;
    const frontmatter = /^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(root, file), 'utf8'))?.[1];
    if (!frontmatter) return unreadable.push({ path, cause: 'no frontmatter' }), [];
    try {
      return [{ ...yaml.load(frontmatter, { schema: yaml.CORE_SCHEMA }), path }];
    } catch (error) {
      return unreadable.push({ path, cause: `${error.reason ?? error.message}${error.mark ? `, line ${error.mark.line + 2}` : ''}` }), [];
    }
  });
}

function readYaml(path) {
  try {
    return yaml.load(readFileSync(path, 'utf8'), { schema: yaml.CORE_SCHEMA }) ?? {};
  } catch (error) {
    return fail(`Cannot read ${path}: ${error.message}`);
  }
}

function findHub(start) {
  for (let folder = resolve(start); ; folder = dirname(folder)) {
    if (existsSync(join(folder, '.taskos/workspace.yaml'))) return folder;
    if (dirname(folder) === folder) return null;
  }
}

function day(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? String(iso) : new Intl.DateTimeFormat('sv-SE', { timeZone: workspace.timezone ?? 'UTC' }).format(date);
}

// A line written as `GA4: 12 purchases` in a YAML list is read as a pair, so it is written back as the text it was.
function text(value) {
  if (value && typeof value === 'object') return Object.entries(value).map(([key, item]) => (Array.isArray(value) ? text(item) : `${key}: ${text(item)}`)).join(', ');
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function withTitles(value) {
  return value.replace(ID, (id) => {
    const record = byId.get(id.toLowerCase());
    return record ? `"${record.title}"${superseded.has(record.id) ? ' (superseded)' : ''}` : id;
  });
}

function page(sections) {
  return sections.filter(Boolean).join('\n\n');
}

function section(heading, lines) {
  return lines.length ? `${heading}\n${lines.join('\n')}` : '';
}

function cut(items, limit, line) {
  const shown = items.slice(0, limit).map((item) => line(item));
  return items.length > limit ? [...shown, `+${items.length - limit} more in \`work/views/overview.md\``] : shown;
}

function list(value) {
  return value === undefined || value === null || value === '' ? [] : Array.isArray(value) ? value : [value];
}

function rank(value, order) {
  return order.includes(value) ? order.indexOf(value) : order.length;
}

function clip(value, length) {
  return value.length > length ? `${value.slice(0, length).trimEnd()}…` : value;
}

function sentence(value) {
  return /[.!?…]$/.test(value) ? value : `${value}.`;
}

// Labels are quoted, so brackets are safe; quotes and angle brackets are not.
function plain(value) {
  return text(value).replace(/["']/g, '’').replace(/</g, '‹').replace(/>/g, '›');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
