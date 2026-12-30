// Startpunkt des lokalen MCP-Servers (stdio). Liest und schreibt nur die Workspace-Datei des Nutzers;
// stellt keine Netzwerkverbindung her. Gebaut nach public/locallift-mcp.mjs (bun run build:mcp).
import { execFile } from "node:child_process";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { DEFAULT_COCKPIT_URL, ToolError, emptyWorkspace, handleRpc, parseWorkspaceFile, type McpContext } from "../lib/local-mcp";
import type { Workspace } from "../lib/local-workspace";

const argument = (name: string) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
};
const defaultWorkspace = () => join(homedir(), ".locallift", "workspace.json");
const file = resolve(argument("--file") ?? process.env["LOCALLIFT_WORKSPACE"] ?? defaultWorkspace());
function cockpitUrl(): string {
  const value = argument("--cockpit") ?? process.env["LOCALLIFT_URL"] ?? DEFAULT_COCKPIT_URL;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) return url.toString();
  } catch { /* fall through */ }
  return DEFAULT_COCKPIT_URL;
}
const cockpit = cockpitUrl();

async function load(): Promise<{ workspace: Workspace; exists: boolean }> {
  let raw: string;
  try { raw = await readFile(file, "utf8"); }
  catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return { workspace: emptyWorkspace(), exists: false };
    throw new ToolError("The workspace file could not be read. It was left untouched.");
  }
  let value: unknown;
  try { value = JSON.parse(raw); }
  catch { throw new ToolError("The workspace file is not readable JSON (an encrypted backup must be exported without password). It was left untouched."); }
  return { workspace: parseWorkspaceFile(value), exists: true };
}
async function save(workspace: Workspace): Promise<void> {
  await mkdir(dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, JSON.stringify(workspace, null, 2), { encoding: "utf8", mode: 0o600 });
  await rename(temporary, file);
}
function openBrowser(url: string): void {
  const [command, args] = process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", url]] as const
    : process.platform === "darwin" ? ["open", [url]] as const : ["xdg-open", [url]] as const;
  try { execFile(command, [...args], { windowsHide: true }, () => undefined).on("error", () => undefined); } catch { /* the link is in the reply */ }
}
const send = (reply: unknown) => process.stdout.write(JSON.stringify(reply) + "\n");

async function handle(line: string): Promise<void> {
  let message: unknown;
  try { message = JSON.parse(line); }
  catch { send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); return; }
  const isToolCall = !!message && typeof message === "object" && (message as Record<string, unknown>)["method"] === "tools/call";
  let loaded = { workspace: emptyWorkspace(), exists: false };
  let failure: string | null = null;
  if (isToolCall) {
    try { loaded = await load(); }
    catch (error) { failure = error instanceof ToolError ? error.message : "The workspace file could not be read."; }
  }
  const context: McpContext = { now: new Date(), file, fileExists: loaded.exists, cockpitUrl: cockpit, ...(process.env["LOCALLIFT_MRERMIN_REF"] ? { mrerminRef: process.env["LOCALLIFT_MRERMIN_REF"] } : {}) };
  const effects = handleRpc(message, () => { if (failure) throw new ToolError(failure); return loaded.workspace; }, context);
  if (effects.workspace) {
    try { await save(effects.workspace); }
    catch {
      const id = effects.reply?.id ?? null;
      send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: "The workspace file could not be written. Nothing was saved." }], isError: true } });
      return;
    }
  }
  if (effects.open) openBrowser(effects.open);
  if (effects.reply) send(effects.reply);
}

// One request at a time: every tool call reads the file fresh and writes it atomically.
let queue: Promise<void> = Promise.resolve();
createInterface({ input: process.stdin, crlfDelay: Infinity }).on("line", (line) => {
  if (!line.trim()) return;
  queue = queue.then(() => handle(line)).catch(() => undefined);
});
process.stderr.write(`LocalLift MCP: ${file}\n`);
