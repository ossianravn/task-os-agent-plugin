// Tells the brief when a newer Task OS is published. It asks GitHub at most once a day per project and remembers
// the answer in `.taskos/local/`, so most briefs make no request. The request carries nothing about the project.
// Only a version number is taken from the answer; every word of the notice is written here, because the brief goes
// straight to the agent.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The same file each host's update command installs from, so the notice never names a version the user cannot get.
const PUBLISHED = 'https://raw.githubusercontent.com/ossianravn/task-os-agent-plugin/main/plugins/task-os/plugin.json';
const RELEASES = 'https://github.com/ossianravn/task-os-agent-plugin/releases';
const INSTALLED = join(dirname(fileURLToPath(import.meta.url)), '../plugin.json');
const VERSION = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
const HOUR = 3_600_000;
const HOW = {
  'claude-code': 'run `claude plugin marketplace update task-os` and then `claude plugin update task-os@task-os` in a terminal',
  codex: 'run `codex plugin marketplace upgrade task-os` in a terminal',
  antigravity: 'run `agy plugin install https://github.com/ossianravn/task-os-agent-plugin/tree/main/plugins/task-os` in a terminal',
  'gemini-cli': 'run `git pull` in your clone of task-os-agent-plugin and then `gemini extensions update task-os`',
};

// The line for the brief, or null when Task OS is current, the check is switched off, or GitHub cannot be reached.
export async function updateNotice({ hub, host, off = false, now = Date.now(), published = publishedVersion }) {
  if (off || process.env.TASKOS_UPDATE_CHECK === '0') return null;
  try {
    const installed = JSON.parse(readFileSync(INSTALLED, 'utf8')).version;
    const path = join(hub, '.taskos/local/update-check.json');
    let state = remembered(path);
    const next = Date.parse(state.next_check);
    if (!(now < next && next <= now + 24 * HOUR)) {
      const found = await published();
      // A failed request is tried again in an hour, so a project opened offline does not wait on it at every brief.
      state = { latest: found ?? state.latest, next_check: new Date(now + (found ? 24 : 1) * HOUR).toISOString() };
      remember(path, state);
    }
    if (!isNewer(state.latest, installed)) return null;
    const how = HOW[host] ?? 'follow "Update and remove" at https://github.com/ossianravn/task-os-agent-plugin#update-and-remove';
    return `Update: Task OS ${state.latest} is out; this is ${installed}. To get it, ${how}, then start a new session. What changed: ${RELEASES}`;
  } catch {
    return null;
  }
}

async function publishedVersion() {
  try {
    const response = await fetch(PUBLISHED, { signal: AbortSignal.timeout(1500), redirect: 'error' });
    if (!response.ok) return null;
    const { version } = JSON.parse(await response.text());
    return VERSION.test(version) ? version : null;
  } catch {
    return null;
  }
}

function isNewer(latest, installed) {
  if (!VERSION.test(latest) || !VERSION.test(installed)) return false;
  const [a, b] = [latest, installed].map((version) => version.split('.').map(Number));
  const part = a.findIndex((number, index) => number !== b[index]);
  return part !== -1 && a[part] > b[part];
}

function remembered(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) ?? {};
  } catch {
    return {};
  }
}

// A folder that cannot be written to, such as a read-only sandbox, costs a request at each brief and nothing else.
function remember(path, state) {
  try {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${JSON.stringify(state, null, 2)}\n`);
  } catch {
    // Nothing to do: the notice does not depend on the file.
  }
}
