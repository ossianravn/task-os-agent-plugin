// The agent that runs this script, and its session id, from the variables each host sets on the commands it runs.
// A host started from another agent's terminal also inherits that agent's variables, so the hosts that mark every
// command with a conversation of their own come first. Gemini CLI sets no session id; the skills mint one.
const env = process.env;
const HOSTS = [
  ['antigravity', env.ANTIGRAVITY_CONVERSATION_ID, env.ANTIGRAVITY_CONVERSATION_ID],
  ['gemini-cli', env.GEMINI_CLI, null],
  ['codex', env.CODEX_THREAD_ID, env.CODEX_THREAD_ID],
  ['claude-code', env.CLAUDECODE || env.CLAUDE_CODE_SESSION_ID, env.CLAUDE_CODE_SESSION_ID],
];
const [name = null, , id = null] = HOSTS.find(([, marker]) => marker) ?? [];

export const host = name;
export const session = id || null;
