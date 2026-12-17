// What the release workflow publishes, taken from the repository so a release cannot say something else.
//   node .github/release-notes.mjs version   the core version, after checking its three manifests agree
//   node .github/release-notes.mjs notes     that version's section of CHANGELOG.md
import { readFileSync } from 'node:fs';

const MANIFESTS = ['plugins/task-os/plugin.json', 'plugins/task-os/.claude-plugin/plugin.json', 'plugins/task-os/gemini-extension.json'];
const versions = MANIFESTS.map((path) => JSON.parse(readFileSync(path, 'utf8')).version);
const [version] = versions;
if (!/^\d+\.\d+\.\d+$/.test(version) || versions.some((other) => other !== version)) {
  fail(`The core's manifests must carry one version:\n${MANIFESTS.map((path, index) => `  ${path}: ${versions[index]}`).join('\n')}`);
}

const [command] = process.argv.slice(2);
if (command === 'version') {
  console.log(version);
} else if (command === 'notes') {
  const lines = readFileSync('CHANGELOG.md', 'utf8').split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith(`## ${version} `) || line === `## ${version}`);
  if (start === -1) fail(`CHANGELOG.md has no "## ${version}" section. Add one saying what changed and what to do after updating.`);
  const length = lines.slice(start + 1).findIndex((line) => line.startsWith('## '));
  const section = lines.slice(start + 1, length === -1 ? undefined : start + 1 + length).join('\n').trim();
  if (!section) fail(`The "## ${version}" section of CHANGELOG.md is empty.`);
  console.log(`${section}\n\nTo update, run the command for your agent under [Update and remove](https://github.com/ossianravn/task-os-agent-plugin#update-and-remove).`);
} else {
  fail('Use: node .github/release-notes.mjs version | notes');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
