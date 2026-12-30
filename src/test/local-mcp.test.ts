import { spawn } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { TOOLS, cockpitLink, emptyWorkspace, handleRpc, newLeadId, parseWorkspaceFile, type McpContext, type RpcEffects } from "../lib/local-mcp";
import { MCP_BOOTSTRAP } from "../lib/mcp-install-links";
import { importWorkspaceFile, type Workspace } from "../lib/local-workspace";
import { syncLocalWorkspace } from "../lib/workspace.server";

const now = new Date(2026, 2, 14, 9, 0);
const context: McpContext = { now, file: "/tmp/workspace.json", fileExists: true, cockpitUrl: "https://locallift.mrermin.de/admin" };
const lead = (id: string, name: string, phone: string | null, region = "DE", extra: Record<string, unknown> = {}) =>
  ({ id, name, category: "Bäckerei", city: "Berlin", address: "Hauptstr. 1", phone, region, ...extra });
const base = (): Workspace => ({ version: 1, dirty: [], searches: [], leads: [
  lead("a", "Bäckerei Krause", "0171 2345678", "DE", { website: null }),
  lead("b", "Friseur Yilmaz", "030 1234567", "DE", { website: "https://yilmaz.example" }),
  lead("c", "Warung Sari", "0812 3456 7890", "ID"),
  lead("d", "Ohne Nummer", null),
], calls: {
  b: { status: "callback", note: "Chef ist Dienstag da", callbackAt: "2026-03-14T09:30" },
  c: { status: "rejected", note: "" },
} });
const call = (workspace: Workspace, name: string, args: Record<string, unknown> = {}): RpcEffects =>
  handleRpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, () => workspace, context);
const data = (effects: RpcEffects) => (effects.reply?.result as { structuredContent: Record<string, any>; isError: boolean });

describe("local MCP protocol", () => {
  it("answers initialize, lists tools and ignores notifications", () => {
    const init = handleRpc({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion: "2024-11-05" } }, emptyWorkspace, context);
    expect(init.reply?.result).toMatchObject({ protocolVersion: "2024-11-05", serverInfo: { name: "locallift" }, capabilities: { tools: {} } });
    expect(handleRpc({ jsonrpc: "2.0", method: "notifications/initialized" }, emptyWorkspace, context).reply).toBeNull();
    const list = handleRpc({ jsonrpc: "2.0", id: 2, method: "tools/list" }, emptyWorkspace, context).reply?.result as { tools: { name: string }[] };
    expect(list.tools.map((t) => t.name)).toEqual(TOOLS.map((t) => t.name));
    expect(handleRpc({ jsonrpc: "2.0", id: 3, method: "resources/list" }, emptyWorkspace, context).reply?.error?.code).toBe(-32601);
  });
  it("offers no tool that fetches or invents leads", () => {
    expect(TOOLS.map((t) => t.name).sort()).toEqual(["add_leads", "check_phone", "find_leads", "get_lead", "next_calls", "open_cockpit", "save_call_result", "website_draft_link", "workspace_summary"]);
  });
});

describe("local MCP tools", () => {
  it("summarises only the user's own file", () => {
    const summary = data(call(base(), "workspace_summary")).structuredContent;
    expect(summary).toMatchObject({ leads: 4, byCountry: { DE: 3, ID: 1 }, callbacks: 1, callbacksDueWithinTheHour: 1 });
    expect(summary["byStatus"]).toMatchObject({ new: 2, callback: 1, rejected: 1 });
    expect(data(call(emptyWorkspace(), "workspace_summary")).structuredContent["hint"]).toContain("No leads yet");
  });
  it("finds leads by text, phone digits, note, status, country and contact option", () => {
    const ids = (args: Record<string, unknown>) => data(call(base(), "find_leads", args)).structuredContent["leads"].map((l: { id: string }) => l.id);
    expect(ids({ query: "krause" })).toEqual(["a"]);
    expect(ids({ query: "1712345" })).toEqual(["a"]);
    expect(ids({ query: "dienstag" })).toEqual(["b"]);
    expect(ids({ status: "new" })).toEqual(["a", "d"]);
    expect(ids({ country: "id" })).toEqual(["c"]);
    expect(ids({ only: "whatsapp" })).toEqual(["a", "c"]);
    expect(ids({ only: "no_website" })).toEqual(["a"]);
    expect(ids({ only: "callbacks" })).toEqual(["b"]);
    expect(data(call(base(), "find_leads", { status: "nope" })).isError).toBe(true);
  });
  it("puts the due callback first and leaves out closed leads and leads without a number", () => {
    const queue = data(call(base(), "next_calls")).structuredContent;
    expect(queue["leads"].map((l: { id: string }) => l.id)).toEqual(["b", "a"]);
    expect(queue["leads"][0]).toMatchObject({ callbackInMinutes: 30, phoneKind: "landline" });
  });
  it("returns links for one lead without WhatsApp for landlines", () => {
    expect(data(call(base(), "get_lead", { id: "a" })).structuredContent["links"]).toMatchObject({ call: "tel:+491712345678", whatsappApp: "whatsapp://send?phone=491712345678" });
    expect(data(call(base(), "get_lead", { id: "b" })).structuredContent["links"]["whatsappApp"]).toBeNull();
    expect(data(call(base(), "get_lead", { id: "zzz" })).isError).toBe(true);
  });
  it("saves only the passed fields and counts a call", () => {
    const saved = call(base(), "save_call_result", { id: "b", status: "interested", appendNote: "Will Angebot", countCall: true });
    expect(saved.workspace?.calls["b"]).toEqual({ status: "interested", note: "Chef ist Dienstag da\nWill Angebot", callbackAt: "2026-03-14T09:30", callLog: [now.toISOString()] });
    expect(saved.workspace?.calls["c"]).toEqual({ status: "rejected", note: "" });
    expect(call(base(), "save_call_result", { id: "b", callbackAt: "" }).workspace?.calls["b"]?.callbackAt).toBe("");
  });
  it("rejects bad input without changing anything", () => {
    for (const args of [{ id: "b" }, { id: "b", callbackAt: "tomorrow" }, { id: "b", status: "sold" }, { id: "b", note: "x", appendNote: "y" }, { id: "nope", status: "won" }]) {
      const result = call(base(), "save_call_result", args);
      expect(data(result).isError).toBe(true);
      expect(result.workspace).toBeUndefined();
    }
  });
  it("adds the user's own leads once and never restores a lead the user deleted", () => {
    const item = { name: "Café Luna", country: "de", phone: "0151 1111111", city: "Köln", website: "" };
    const first = call(base(), "add_leads", { leads: [item, item, { name: "Kiosk Ali", country: "DE" }] });
    expect(data(first).structuredContent).toMatchObject({ added: 2, duplicates: 1, total: 6 });
    const added = first.workspace?.leads.find((l) => l.name === "Café Luna");
    expect(added).toMatchObject({ id: newLeadId("Café Luna", "0151 1111111", "Köln", "DE"), region: "DE", website: null, address: "", category: "" });
    expect(first.workspace?.leads.find((l) => l.name === "Kiosk Ali")).not.toHaveProperty("website");
    expect(data(call(first.workspace!, "add_leads", { leads: [item] })).structuredContent).toMatchObject({ added: 0, duplicates: 1 });
    const deleted = { ...base(), deletedLeads: [added!.id] };
    const again = call(deleted, "add_leads", { leads: [item] });
    expect(data(again).structuredContent).toMatchObject({ added: 0, skippedBecauseTheUserDeletedThem: 1 });
    expect(again.workspace).toBeUndefined();
    expect(data(call(base(), "add_leads", { leads: [{ name: "X", country: "Germany" }] })).isError).toBe(true);
  });
  it("checks phone numbers offline", () => {
    expect(data(call(base(), "check_phone", { phone: "0171 2345678", country: "DE" })).structuredContent).toMatchObject({ valid: true, international: "+491712345678", kind: "mobile" });
    expect(data(call(base(), "check_phone", { phone: "030 1234567", country: "DE" })).structuredContent).toMatchObject({ kind: "landline", whatsappApp: null });
    expect(data(call(base(), "check_phone", { phone: "0171 2345678" })).structuredContent["valid"]).toBe(false);
  });
  it("opens only the configured cockpit address", () => {
    const opened = call(base(), "open_cockpit", { id: "a", view: "dialer" });
    expect(opened.open).toBe("https://locallift.mrermin.de/admin?view=dialer&q=B%C3%A4ckerei+Krause");
    expect(cockpitLink("http://localhost:5000/admin")).toBe("http://localhost:5000/admin");
    expect(call(base(), "find_leads").open).toBeUndefined();
  });
  it("builds the MrErmin link from the lead and the user's own referral code", () => {
    const link = new URL(String(data(handleRpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "website_draft_link", arguments: { id: "a" } } }, base, { ...context, mrerminRef: "abc123" })).structuredContent["link"]));
    expect(link.origin + link.pathname).toBe("https://mrermin.de/entwurf");
    expect(Object.fromEntries(link.searchParams)).toMatchObject({ name: "Bäckerei Krause", ort: "Berlin", typ: "business", ref: "abc123" });
    expect(new URL(String(data(call(base(), "website_draft_link", { id: "a" })).structuredContent["link"])).searchParams.has("ref")).toBe(false);
  });
});

describe("workspace file", () => {
  it("refuses foreign files instead of overwriting them", () => {
    expect(() => parseWorkspaceFile([{ id: "x" }])).toThrow(/not a LocalLift workspace/);
    expect(() => parseWorkspaceFile({ version: 1, leads: [{ id: 1 }], calls: {}, searches: [] })).toThrow(/not a valid/);
    expect(parseWorkspaceFile(JSON.parse(JSON.stringify(base()))).leads).toHaveLength(4);
  });
  it("keeps deletions, edit markers and open searches of the file", () => {
    const stored = { ...base(), deletedLeads: ["gone"], editedLeads: ["a"], searches: [{ query: "Bäcker", region: "DE", pages: 1, noWeb: true }] };
    expect(parseWorkspaceFile(JSON.parse(JSON.stringify(stored)))).toMatchObject({ deletedLeads: ["gone"], editedLeads: ["a"], searches: stored.searches });
  });
  it("reaches the cockpit through import: new leads, status, note and counted calls arrive", () => {
    const file = call(call(base(), "add_leads", { leads: [{ name: "Café Luna", country: "DE" }] }).workspace!, "save_call_result", { id: "a", status: "interested", note: "Ruft zurück", countCall: true }).workspace!;
    const cockpit = importWorkspaceFile(base(), JSON.parse(JSON.stringify(file)));
    expect(cockpit.leads).toHaveLength(5);
    expect(cockpit.calls["a"]).toMatchObject({ status: "interested", note: "Ruft zurück", callLog: [now.toISOString()] });
  });
  it("lets a callback time already set in the cockpit win over the file", () => {
    const file = call(base(), "save_call_result", { id: "b", callbackAt: "2026-03-20T15:00", note: "Neu" }).workspace!;
    const cockpit = importWorkspaceFile(base(), JSON.parse(JSON.stringify(file)));
    expect(cockpit.calls["b"]).toMatchObject({ note: "Neu", callbackAt: "2026-03-14T09:30" });
    expect(importWorkspaceFile(base(), JSON.parse(JSON.stringify(call(base(), "save_call_result", { id: "a", callbackAt: "2026-03-20T15:00" }).workspace!))).calls["a"]?.callbackAt).toBe("2026-03-20T15:00");
  });
});

describe("downloadable server file", () => {
  const bundle = resolve("public/locallift-mcp.mjs");
  async function session(file: string, messages: unknown[]): Promise<any[]> {
    const child = spawn(process.execPath, [bundle, "--file", file], { stdio: ["pipe", "pipe", "ignore"], env: { PATH: "" } });
    let out = "";
    child.stdout.on("data", (chunk) => { out += String(chunk); });
    for (const message of messages) child.stdin.write(JSON.stringify(message) + "\n");
    const expected = messages.filter((m) => (m as { id?: unknown }).id !== undefined).length;
    await new Promise<void>((done, fail) => {
      const timer = setTimeout(() => { child.kill(); fail(new Error("no reply: " + out)); }, 15000);
      child.stdout.on("data", () => { if (out.split("\n").filter(Boolean).length >= expected) { clearTimeout(timer); done(); } });
    });
    child.stdin.end();
    return out.split("\n").filter(Boolean).map((line) => JSON.parse(line));
  }
  it("matches the source, works on a file on disk and syncs into the cockpit", async () => {
    const directory = await mkdtemp(join(tmpdir(), "ll-mcp-"));
    const file = join(directory, "workspace.json");
    await writeFile(file, JSON.stringify(base()));
    const replies = await session(file, [
      { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } },
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "tools/list" },
      { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "save_call_result", arguments: { id: "a", status: "won", note: "Bestellt" } } },
      { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "find_leads", arguments: { status: "won" } } },
    ]);
    expect(replies.map((r) => r.id)).toEqual([1, 2, 3, 4]);
    expect(replies[1].result.tools.map((t: { name: string; description: string }) => [t.name, t.description])).toEqual(TOOLS.map((t) => [t.name, t.description]));
    expect(replies[3].result.structuredContent.leads.map((l: { id: string }) => l.id)).toEqual(["a"]);
    const stored = JSON.parse(await readFile(file, "utf8"));
    expect(stored.calls.a).toEqual({ status: "won", note: "Bestellt" });
    expect(stored.leads).toHaveLength(4);
    const synced = await syncLocalWorkspace(base(), directory);
    expect(synced.calls["a"]).toMatchObject({ status: "won", note: "Bestellt" });
  }, 30000);
  it("leaves a foreign file untouched and creates nothing when only reading", async () => {
    const directory = await mkdtemp(join(tmpdir(), "ll-mcp-"));
    const foreign = join(directory, "other.json");
    await writeFile(foreign, '{"hello":"world"}');
    const refused = await session(foreign, [{ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "save_call_result", arguments: { id: "a", status: "won" } } }]);
    expect(refused[0].result.isError).toBe(true);
    expect(await readFile(foreign, "utf8")).toBe('{"hello":"world"}');
    const missing = join(directory, "missing.json");
    const read = await session(missing, [{ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "workspace_summary", arguments: {} } }]);
    expect(read[0].result.structuredContent).toMatchObject({ leads: 0, fileExists: false });
    await expect(readFile(missing, "utf8")).rejects.toThrow();
  }, 30000);
  it("starts offline via the one-click bootstrap command and defaults to ~/.locallift/workspace.json", async () => {
    const fakeHome = await mkdtemp(join(tmpdir(), "ll-home-"));
    const dir = join(fakeHome, ".locallift");
    await mkdir(dir, { recursive: true });
    await copyFile(bundle, join(dir, "locallift-mcp.mjs"));
    await writeFile(join(dir, "workspace.json"), JSON.stringify(base()));
    const runBootstrap = (extraArgs: string[]) => new Promise<any[]>((done, fail) => {
      const child = spawn(process.execPath, ["-e", MCP_BOOTSTRAP, ...extraArgs], {
        stdio: ["pipe", "pipe", "pipe"],
        env: { HOME: fakeHome, USERPROFILE: fakeHome, PATH: "" },
      });
      let out = "", err = "";
      child.stdout.on("data", (c) => { out += String(c); });
      child.stderr.on("data", (c) => { err += String(c); });
      const messages = [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } },
        { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "workspace_summary", arguments: {} } },
      ];
      for (const m of messages) child.stdin.write(JSON.stringify(m) + "\n");
      const timer = setTimeout(() => { child.kill(); fail(new Error("timeout: " + out + " err: " + err)); }, 15000);
      child.stdout.on("data", () => {
        const lines = out.split("\n").filter(Boolean);
        if (lines.length >= 2) { clearTimeout(timer); child.stdin.end(); done(lines.map((l) => JSON.parse(l))); }
      });
    });
    const replies = await runBootstrap([]);
    expect(replies[1].result.structuredContent).toMatchObject({ leads: 4, fileExists: true });
    const other = join(fakeHome, "custom.json");
    const customReplies = await runBootstrap(["--", "--file", other]);
    expect(customReplies[1].result.structuredContent).toMatchObject({ leads: 0, fileExists: false });
  }, 30000);
});
