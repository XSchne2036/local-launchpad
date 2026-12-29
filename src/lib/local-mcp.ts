// Lokaler MCP-Server: reine Werkzeuglogik über einer Workspace-Datei des Nutzers.
// Kein Netzwerk, keine eigenen Daten: jedes Werkzeug arbeitet nur auf der übergebenen Arbeitsmappe.
import { mrerminBuildUrl, type Lead } from "./builders";
import { callbackUrgency } from "./call-queue";
import { dialerQueue } from "./dialer";
import { hasCallLink, hasNoWebsite, hasWhatsApp, matchesLeadQuery } from "./lead-filters";
import { STATUSES, callsOnDay, importWorkspaceFile, recordCall, updateCall, type CallState, type Status, type Workspace } from "./local-workspace";
import { displayPhone, findCountry, normalizePhone, phoneKind, telUrl, whatsappAppUrl, whatsappUrl } from "./phone";

export const MCP_SERVER = { name: "locallift", title: "LocalLift", version: "1.0.0" } as const;
export const MCP_PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"] as const;
export const DEFAULT_COCKPIT_URL = "https://locallift.mrermin.de/admin";
export const MAX_NEW_LEADS = 200;

export type McpContext = { now: Date; file: string; fileExists: boolean; cockpitUrl: string; mrerminRef?: string };
export type ToolOutcome = { data: Record<string, unknown>; workspace?: Workspace; open?: string };
type Args = Record<string, unknown>;
type Tool = { name: string; title: string; description: string; inputSchema: Record<string, unknown>; readOnly: boolean; run: (workspace: Workspace, args: Args, context: McpContext) => ToolOutcome };

export class ToolError extends Error {}
export const emptyWorkspace = (): Workspace => ({ version: 1, leads: [], calls: {}, dirty: [], searches: [] });

/** Liest eine LocalLift-Datei (Export oder data.local/workspace.json) streng: Unbekanntes wird nie überschrieben. */
export function parseWorkspaceFile(value: unknown): Workspace {
  if (!value || typeof value !== "object" || Array.isArray(value) || (value as Record<string, unknown>)["version"] !== 1) {
    throw new ToolError("This file is not a LocalLift workspace (version 1). It was left untouched.");
  }
  try { return importWorkspaceFile(emptyWorkspace(), value); }
  catch { throw new ToolError("This file is not a valid LocalLift workspace. It was left untouched."); }
}

const STATUS_IDS = STATUSES.map((s) => s.id);
const text = (args: Args, key: string, max: number): string | undefined => {
  const value = args[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") throw new ToolError(`"${key}" must be text.`);
  if (value.length > max) throw new ToolError(`"${key}" is longer than ${max} characters.`);
  return value;
};
const required = (args: Args, key: string, max: number): string => {
  const value = text(args, key, max)?.trim();
  if (!value) throw new ToolError(`"${key}" is required.`);
  return value;
};
const count = (args: Args, key: string, fallback: number, max: number): number => {
  const value = args[key];
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw new ToolError(`"${key}" must be a whole number.`);
  return Math.min(value, max);
};
const statusOf = (args: Args): Status | undefined => {
  const value = text(args, "status", 20);
  if (value === undefined) return undefined;
  const status = STATUS_IDS.find((id) => id === value);
  if (!status) throw new ToolError(`"status" must be one of: ${STATUS_IDS.join(", ")}.`);
  return status;
};
const countryOf = (args: Args, key = "country"): string | undefined => {
  const value = text(args, key, 2)?.trim().toUpperCase();
  if (!value) return undefined;
  if (!findCountry(value)) throw new ToolError(`"${key}" must be a two-letter country code such as DE, US or ID.`);
  return value;
};
const LOCAL_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const pad = (n: number) => String(n).padStart(2, "0");
const localTime = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

function leadOf(workspace: Workspace, args: Args): Lead {
  const id = required(args, "id", 200);
  const lead = workspace.leads.find((l) => l.id === id);
  if (!lead) throw new ToolError(`No lead with id "${id}" in this workspace. Use find_leads first.`);
  return lead;
}
function row(lead: Lead, call: CallState | undefined, now: Date) {
  const urgency = callbackUrgency(call?.callbackAt, call?.status, now);
  return {
    id: lead.id, name: lead.name, category: lead.category, city: lead.city, country: lead.region,
    phone: displayPhone(lead.phone, lead.region) || null, phoneKind: phoneKind(lead.phone, lead.region),
    website: lead.website === undefined ? "unknown" : lead.website || null,
    status: call?.status ?? "new", calls: call?.callLog?.length ?? 0,
    ...(call?.callbackAt ? { callbackAt: call.callbackAt } : {}),
    ...(urgency ? { callbackInMinutes: urgency.minutes } : {}),
  };
}
export function cockpitLink(base: string, lead?: Lead, view?: string): string {
  const url = new URL(base);
  if (view === "dialer" || view === "pipeline") url.searchParams.set("view", view);
  if (lead) url.searchParams.set("q", lead.name);
  return url.toString();
}
function hash(value: string): string {
  let a = 0x811c9dc5, b = 0x01000193;
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b + c, 0x85ebca6b) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}
/** Gleiche Firma (Name, Nummer, Ort, Land) ergibt dieselbe Kennung: erneutes Hinzufügen erzeugt keine Dubletten. */
export function newLeadId(name: string, phone: string | null, city: string, region: string): string {
  return "mcp-" + hash([name.trim().toLowerCase(), normalizePhone(phone, region) ?? phone ?? "", city.trim().toLowerCase(), region].join("|"));
}

const leadIdInput = { id: { type: "string", description: "Lead id from find_leads or next_calls." } };
export const TOOLS: Tool[] = [
  {
    name: "workspace_summary", title: "Workspace summary", readOnly: true,
    description: "Overview of the user's own LocalLift workspace file on this computer: number of leads, results per status, countries, callbacks due and calls made today. Call this first.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    run: (workspace, _args, context) => {
      const byStatus: Record<string, number> = Object.fromEntries(STATUS_IDS.map((id) => [id, 0]));
      const byCountry: Record<string, number> = {};
      let callbacksDue = 0, callbacks = 0;
      for (const lead of workspace.leads) {
        const call = workspace.calls[lead.id];
        const status = call?.status ?? "new";
        byStatus[status] = (byStatus[status] ?? 0) + 1;
        byCountry[lead.region] = (byCountry[lead.region] ?? 0) + 1;
        if (call?.callbackAt) callbacks++;
        if (callbackUrgency(call?.callbackAt, call?.status, context.now)) callbacksDue++;
      }
      return { data: {
        file: context.file, fileExists: context.fileExists, leads: workspace.leads.length, byStatus, byCountry,
        callbacks, callbacksDueWithinTheHour: callbacksDue, callsToday: callsOnDay(workspace.calls, context.now),
        cockpit: context.cockpitUrl,
        ...(workspace.leads.length ? {} : { hint: "No leads yet. The user finds businesses with the search in the LocalLift cockpit (needs internet once) and exports them, or you add the user's own leads with add_leads." }),
      } };
    },
  },
  {
    name: "find_leads", title: "Find leads", readOnly: true,
    description: "Search the user's own leads by free text (company, city, industry, address, phone digits, email, note, customer answer) and filter by status, country or contact option. Returns compact rows; use get_lead for details.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      query: { type: "string", description: "Free text; several words must all match." },
      status: { type: "string", enum: STATUS_IDS },
      country: { type: "string", description: "Two-letter country code, e.g. DE." },
      only: { type: "string", enum: ["phone", "whatsapp", "no_website", "callbacks"], description: "phone: callable number; whatsapp: mobile number; no_website: no website listed; callbacks: has a callback time." },
      limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
      offset: { type: "integer", minimum: 0, default: 0 },
    } },
    run: (workspace, args, context) => {
      const query = text(args, "query", 200)?.trim() ?? "";
      const status = statusOf(args);
      const country = countryOf(args);
      const only = text(args, "only", 20);
      if (only !== undefined && !["phone", "whatsapp", "no_website", "callbacks"].includes(only)) throw new ToolError('"only" must be phone, whatsapp, no_website or callbacks.');
      const limit = Math.max(1, count(args, "limit", 20, 100));
      const offset = count(args, "offset", 0, 1_000_000);
      const matches = workspace.leads.filter((lead) => {
        const call = workspace.calls[lead.id];
        if (status && (call?.status ?? "new") !== status) return false;
        if (country && lead.region !== country) return false;
        if (only === "phone" && !hasCallLink(lead)) return false;
        if (only === "whatsapp" && !hasWhatsApp(lead)) return false;
        if (only === "no_website" && !hasNoWebsite(lead)) return false;
        if (only === "callbacks" && !call?.callbackAt) return false;
        return !query || matchesLeadQuery(lead, call, query);
      });
      return { data: { total: matches.length, offset, leads: matches.slice(offset, offset + limit).map((lead) => row(lead, workspace.calls[lead.id], context.now)) } };
    },
  },
  {
    name: "get_lead", title: "Lead details", readOnly: true,
    description: "Everything stored about one lead: company data, call result, note, customer answer, callback time, call history and ready-to-use links (phone, WhatsApp, Google Maps, the lead in the LocalLift cockpit).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: leadIdInput },
    run: (workspace, args, context) => {
      const lead = leadOf(workspace, args);
      const call = workspace.calls[lead.id];
      const whatsapp = hasWhatsApp(lead);
      return { data: {
        lead: { ...row(lead, call, context.now), address: lead.address, email: lead.email ?? null, rating: lead.rating ?? null, ratingCount: lead.rating_count ?? null },
        result: { status: call?.status ?? "new", note: call?.note ?? "", customerResponse: call?.customerResponse ?? "", callbackAt: call?.callbackAt ?? "", callLog: call?.callLog ?? [] },
        links: {
          call: telUrl(lead.phone, lead.region), whatsappApp: whatsapp ? whatsappAppUrl(lead.phone, lead.region) : null,
          whatsappWeb: whatsapp ? whatsappUrl(lead.phone, lead.region) : null, maps: lead.google_maps_uri ?? null,
          cockpit: cockpitLink(context.cockpitUrl, lead),
        },
      } };
    },
  },
  {
    name: "next_calls", title: "Next calls", readOnly: true,
    description: "The order in which to call: callbacks that are due within the next hour first (earliest first), then open leads. Won and rejected leads and callbacks further in the future are left out. Only leads with a callable number are returned.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      country: { type: "string", description: "Two-letter country code, e.g. DE." },
      limit: { type: "integer", minimum: 1, maximum: 50, default: 10 },
    } },
    run: (workspace, args, context) => {
      const country = countryOf(args);
      const limit = Math.max(1, count(args, "limit", 10, 50));
      const pool = workspace.leads.filter((lead) => (!country || lead.region === country) && hasCallLink(lead));
      const queue = dialerQueue(pool, workspace.calls, context.now);
      return { data: { waiting: queue.length, leads: queue.slice(0, limit).map((lead) => row(lead, workspace.calls[lead.id], context.now)) } };
    },
  },
  {
    name: "save_call_result", title: "Save call result", readOnly: false,
    description: "Store what happened in a call with one lead in the user's workspace file: result status, note, what the customer said and a callback time. Only the fields you pass are changed. The user sees the change in the LocalLift cockpit after \"Sync locally\" or after importing the file.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: {
      ...leadIdInput,
      status: { type: "string", enum: STATUS_IDS },
      note: { type: "string", description: "Replaces the note." },
      appendNote: { type: "string", description: "Added as a new line below the existing note." },
      customerResponse: { type: "string", description: "What the customer said." },
      callbackAt: { type: "string", description: "Agreed callback in the user's local time as YYYY-MM-DDTHH:mm; empty text removes it." },
      countCall: { type: "boolean", description: "true counts one call attempt now." },
    } },
    run: (workspace, args, context) => {
      const lead = leadOf(workspace, args);
      const status = statusOf(args);
      const note = text(args, "note", 5000);
      const append = text(args, "appendNote", 5000)?.trim();
      const customerResponse = text(args, "customerResponse", 5000);
      const callbackAt = text(args, "callbackAt", 16)?.trim();
      if (note !== undefined && append) throw new ToolError('Pass either "note" or "appendNote", not both.');
      if (callbackAt && (!LOCAL_TIME.test(callbackAt) || Number.isNaN(new Date(callbackAt).getTime()))) throw new ToolError('"callbackAt" must look like 2026-03-14T10:30 (local time).');
      const countCall = args["countCall"];
      if (countCall !== undefined && typeof countCall !== "boolean") throw new ToolError('"countCall" must be true or false.');
      const before = workspace.calls[lead.id];
      const patch: Partial<CallState> = {
        ...(status ? { status } : {}),
        ...(note !== undefined ? { note } : {}),
        ...(append ? { note: [before?.note ?? "", append].filter(Boolean).join("\n") } : {}),
        ...(customerResponse !== undefined ? { customerResponse } : {}),
        ...(callbackAt !== undefined ? { callbackAt } : {}),
      };
      if (!Object.keys(patch).length && !countCall) throw new ToolError("Nothing to save: pass at least one field.");
      let next = Object.keys(patch).length ? updateCall(workspace, lead.id, patch) : workspace;
      if (countCall) next = recordCall(next, lead.id, context.now);
      const call = next.calls[lead.id];
      return { workspace: { ...next, dirty: workspace.dirty }, data: { saved: true, lead: row(lead, call, context.now), note: call?.note ?? "", customerResponse: call?.customerResponse ?? "" } };
    },
  },
  {
    name: "add_leads", title: "Add own leads", readOnly: false,
    description: `Add the user's own businesses to their workspace file (up to ${MAX_NEW_LEADS} per call), for example from a list the user provides. Adding the same business again does not create a duplicate. This tool never invents or downloads leads.`,
    inputSchema: { type: "object", additionalProperties: false, required: ["leads"], properties: { leads: { type: "array", minItems: 1, maxItems: MAX_NEW_LEADS, items: {
      type: "object", additionalProperties: false, required: ["name", "country"], properties: {
        name: { type: "string" }, country: { type: "string", description: "Two-letter country code of the business, e.g. DE." },
        phone: { type: "string" }, category: { type: "string", description: "Industry, e.g. Bakery." }, city: { type: "string" },
        address: { type: "string" }, website: { type: "string", description: "Website address; empty text means the business has none; leave out when unknown." }, email: { type: "string" },
      } } } } },
    run: (workspace, args, context) => {
      const items = args["leads"];
      if (!Array.isArray(items) || !items.length) throw new ToolError('"leads" must be a list with at least one business.');
      if (items.length > MAX_NEW_LEADS) throw new ToolError(`At most ${MAX_NEW_LEADS} leads per call.`);
      const known = new Set(workspace.leads.map((l) => l.id));
      const removed = new Set(workspace.deletedLeads ?? []);
      const added: Lead[] = [];
      let duplicates = 0, previouslyDeleted = 0;
      items.forEach((item, index) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) throw new ToolError(`Lead ${index + 1} is not an object.`);
        const entry = item as Args;
        const name = required(entry, "name", 200);
        const region = countryOf(entry);
        if (!region) throw new ToolError(`Lead ${index + 1} ("${name}") needs a two-letter country code.`);
        const phone = text(entry, "phone", 60)?.trim() || null;
        const city = text(entry, "city", 120)?.trim() ?? "";
        const website = text(entry, "website", 500);
        const email = text(entry, "email", 200)?.trim();
        const id = newLeadId(name, phone, city, region);
        if (removed.has(id)) { previouslyDeleted++; return; }
        if (known.has(id)) { duplicates++; return; }
        known.add(id);
        added.push({ id, name, category: text(entry, "category", 120)?.trim() ?? "", city, address: text(entry, "address", 300)?.trim() ?? "", phone, region,
          ...(website !== undefined ? { website: website.trim() || null } : {}), ...(email ? { email } : {}) });
      });
      return {
        ...(added.length ? { workspace: { ...workspace, leads: [...workspace.leads, ...added] } } : {}),
        data: { added: added.length, duplicates, skippedBecauseTheUserDeletedThem: previouslyDeleted, total: workspace.leads.length + added.length,
          leads: added.slice(0, 20).map((lead) => row(lead, undefined, context.now)) },
      };
    },
  },
  {
    name: "check_phone", title: "Check phone number", readOnly: true,
    description: "Normalise any phone number for 245 countries and tell whether it is a mobile or a landline number. Returns the international format and ready-to-use call and WhatsApp links. Works without internet.",
    inputSchema: { type: "object", additionalProperties: false, required: ["phone"], properties: {
      phone: { type: "string" }, country: { type: "string", description: "Two-letter country code; needed for numbers without international prefix." },
    } },
    run: (_workspace, args) => {
      const phone = required(args, "phone", 60);
      const country = countryOf(args) ?? null;
      const e164 = normalizePhone(phone, country);
      if (!e164) return { data: { valid: false, hint: "Pass a country code or a number starting with +." } };
      const kind = phoneKind(phone, country);
      return { data: { valid: true, international: e164, display: displayPhone(phone, country), kind, call: telUrl(phone, country),
        whatsappApp: kind === "landline" ? null : whatsappAppUrl(phone, country), whatsappWeb: kind === "landline" ? null : whatsappUrl(phone, country) } };
    },
  },
  {
    name: "website_draft_link", title: "Website draft link", readOnly: true,
    description: "Build the link that starts a website draft for one lead at MrErmin (name, industry, city and language are filled in from the lead). Nothing is sent: the draft starts only when the user opens the link.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: leadIdInput },
    run: (workspace, args, context) => ({ data: { link: mrerminBuildUrl(leadOf(workspace, args), "en", context.mrerminRef ?? ""), note: "Opening the link needs internet and sends the shown business details to mrermin.de." } }),
  },
  {
    name: "open_cockpit", title: "Open LocalLift cockpit", readOnly: true,
    description: "Open the LocalLift cockpit in the user's browser so they see the calling screen: the list, the pipeline or the power dialer, optionally with one lead searched. The cockpit shows the data stored in the user's browser; changes made here appear there after \"Sync locally\" or an import of the workspace file.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      id: { type: "string", description: "Optional lead id to search for in the cockpit." },
      view: { type: "string", enum: ["list", "pipeline", "dialer"], default: "list" },
    } },
    run: (workspace, args, context) => {
      const view = text(args, "view", 10) ?? "list";
      if (!["list", "pipeline", "dialer"].includes(view)) throw new ToolError('"view" must be list, pipeline or dialer.');
      const url = cockpitLink(context.cockpitUrl, args["id"] === undefined ? undefined : leadOf(workspace, args), view);
      return { open: url, data: { url } };
    },
  },
];

export const localNow = localTime;

type RpcRequest = { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };
export type RpcReply = { jsonrpc: "2.0"; id: string | number | null; result?: unknown; error?: { code: number; message: string } };
export type RpcEffects = { reply: RpcReply | null; workspace?: Workspace; open?: string };

/** Ein JSON-RPC-Aufruf des MCP-Protokolls; Benachrichtigungen ohne id bleiben unbeantwortet. */
export function handleRpc(message: unknown, workspace: () => Workspace, context: McpContext): RpcEffects {
  const request = (message && typeof message === "object" && !Array.isArray(message) ? message : {}) as RpcRequest;
  const id = typeof request.id === "string" || typeof request.id === "number" ? request.id : null;
  const fail = (code: number, text: string): RpcEffects => ({ reply: { jsonrpc: "2.0", id, error: { code, message: text } } });
  if (request.jsonrpc !== "2.0" || typeof request.method !== "string") return fail(-32600, "Invalid request");
  if (request.id === undefined) return { reply: null };
  const ok = (result: unknown): RpcEffects => ({ reply: { jsonrpc: "2.0", id, result } });
  const params = (request.params && typeof request.params === "object" && !Array.isArray(request.params) ? request.params : {}) as Args;
  switch (request.method) {
    case "initialize": {
      const wanted = params["protocolVersion"];
      return ok({
        protocolVersion: MCP_PROTOCOLS.find((v) => v === wanted) ?? MCP_PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: MCP_SERVER,
        instructions: "LocalLift is a privacy-first calling cockpit. These tools work only on the user's own workspace file on this computer and never download leads. Start with workspace_summary. Use open_cockpit so the user sees the calling screen. Every call is placed by the user, never by you.",
      });
    }
    case "ping": return ok({});
    case "tools/list":
      return ok({ tools: TOOLS.map((tool) => ({ name: tool.name, title: tool.title, description: tool.description, inputSchema: tool.inputSchema,
        annotations: { title: tool.title, readOnlyHint: tool.readOnly, destructiveHint: false, openWorldHint: false } })) });
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === params["name"]);
      if (!tool) return fail(-32602, `Unknown tool: ${String(params["name"])}`);
      const args = params["arguments"];
      try {
        const outcome = tool.run(workspace(), (args && typeof args === "object" && !Array.isArray(args) ? args : {}) as Args, context);
        return { ...ok({ content: [{ type: "text", text: JSON.stringify(outcome.data, null, 2) }], structuredContent: outcome.data, isError: false }),
          ...(outcome.workspace ? { workspace: outcome.workspace } : {}), ...(outcome.open ? { open: outcome.open } : {}) };
      } catch (error) {
        const reason = error instanceof ToolError ? error.message : "The tool failed unexpectedly. Nothing was changed.";
        return ok({ content: [{ type: "text", text: reason }], isError: true });
      }
    }
    default: return fail(-32601, `Method not found: ${request.method}`);
  }
}
