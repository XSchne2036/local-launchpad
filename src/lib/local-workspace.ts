import type { Lead } from "./builders";
import { legacyLeads } from "./places";
import type { AiPitch } from "./pitch";

export const STATUSES = [
  { id: "new", label: "Neu" }, { id: "no_answer", label: "Nicht erreicht" },
  { id: "callback", label: "Rückruf" }, { id: "interested", label: "Interesse" },
  { id: "demo_sent", label: "Demo gesendet" }, { id: "rejected", label: "Absage" },
  { id: "won", label: "Gewonnen" },
] as const;
export type Status = (typeof STATUSES)[number]["id"];
export type CallState = { status: Status; note: string; customerResponse?: string; callbackAt?: string; aiPitch?: AiPitch; callLog?: string[]; previewUrl?: string };
export type SearchJob = { query: string; region: string; pages: number; noWeb: boolean; onlyPhone?: boolean };
export type Workspace = {
  version: 1;
  leads: Lead[];
  calls: Record<string, CallState>;
  dirty: string[];
  searches: SearchJob[];
  editedLeads?: string[];
  deletedLeads?: string[];
};
type StorageAccess = Pick<Storage, "getItem" | "setItem">;
const KEY = "ll-workspace-v1";

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isLead(value: unknown): value is Lead {
  return record(value) && ["id", "name", "category", "city", "address", "region"].every((key) => typeof value[key] === "string")
    && (value["phone"] === null || typeof value["phone"] === "string");
}
function validWebsite(value: unknown): boolean {
  return record(value) && (value["website"] === undefined || value["website"] === null || typeof value["website"] === "string");
}
function validCalls(value: unknown): Record<string, CallState> {
  if (!record(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([id, call]) => {
    if (!record(call) || typeof call["note"] !== "string") return [];
    const status = STATUSES.find((s) => s.id === call["status"])?.id;
    if (!status) return [];
    return [[id, { status, note: call["note"],
      ...(typeof call["customerResponse"] === "string" ? { customerResponse: call["customerResponse"] } : {}),
      ...(typeof call["callbackAt"] === "string" ? { callbackAt: call["callbackAt"] } : {}),
      ...(typeof call["previewUrl"] === "string" ? { previewUrl: call["previewUrl"] } : {}),
      ...(Array.isArray(call["callLog"]) ? { callLog: call["callLog"].filter((x): x is string => typeof x === "string") } : {}),
      ...(record(call["aiPitch"]) && typeof call["aiPitch"]["opener"] === "string" && Array.isArray(call["aiPitch"]["objections"]) ? { aiPitch: call["aiPitch"] as AiPitch } : {}),
    }]];
  }));
}
function isSearch(value: unknown): value is SearchJob {
  return record(value) && typeof value["query"] === "string" && typeof value["region"] === "string"
    && typeof value["pages"] === "number" && value["pages"] >= 1 && value["pages"] <= 5 && typeof value["noWeb"] === "boolean"
    && (value["onlyPhone"] === undefined || typeof value["onlyPhone"] === "boolean");
}
export function loadWorkspace(storage: StorageAccess, initial: Lead[] = []): Workspace {
  const empty: Workspace = { version: 1, leads: initial, calls: {}, dirty: [], searches: [] };
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return { ...empty, calls: validCalls(JSON.parse(storage.getItem("ll-callstate") || "{}")) };
    const value: unknown = JSON.parse(raw);
    if (!record(value) || value["version"] !== 1) return empty;
    return {
      version: 1,
      leads: Array.isArray(value["leads"]) ? value["leads"].filter((lead): lead is Lead => isLead(lead) && validWebsite(lead)) : initial,
      calls: validCalls(value["calls"]),
      dirty: Array.isArray(value["dirty"]) ? value["dirty"].filter((id): id is string => typeof id === "string") : [],
      searches: Array.isArray(value["searches"]) ? value["searches"].filter(isSearch) : [],
      editedLeads: Array.isArray(value["editedLeads"]) ? value["editedLeads"].filter((id): id is string => typeof id === "string") : [],
      deletedLeads: Array.isArray(value["deletedLeads"]) ? value["deletedLeads"].filter((id): id is string => typeof id === "string") : [],
    };
  } catch { return empty; }
}
export function saveWorkspace(storage: StorageAccess, workspace: Workspace): boolean {
  try {
    const serialized = JSON.stringify(workspace);
    storage.setItem(KEY, serialized);
    return storage.getItem(KEY) === serialized;
  } catch { return false; }
}
export function updateCall(workspace: Workspace, id: string, patch: Partial<CallState>): Workspace {
  return { ...workspace, calls: { ...workspace.calls, [id]: { ...(workspace.calls[id] ?? { status: "new", note: "" }), ...patch } }, dirty: [...new Set([...workspace.dirty, id])] };
}
/** Zählt einen Anruf, sobald eine Rufnummer angetippt wird. */
export function recordCall(workspace: Workspace, id: string, now: Date): Workspace {
  return updateCall(workspace, id, { callLog: [...(workspace.calls[id]?.callLog ?? []), now.toISOString()] });
}
/** Anrufe am selben lokalen Kalendertag wie `day`. */
export function callsOnDay(calls: Record<string, CallState>, day: Date): number {
  const key = day.toDateString();
  return Object.values(calls).reduce((n, c) => n + (c.callLog ?? []).filter((t) => new Date(t).toDateString() === key).length, 0);
}
export function queueSearch(workspace: Workspace, job: SearchJob): Workspace {
  if (workspace.searches.some((s) => JSON.stringify(s) === JSON.stringify(job))) return workspace;
  return { ...workspace, searches: [...workspace.searches, job] };
}
export function mergeRemote(workspace: Workspace, leads: Lead[], calls: Record<string, CallState>): Workspace {
  const merged = new Map(workspace.leads.map((l) => [l.id, l]));
  for (const lead of leads) {
    if (workspace.deletedLeads?.includes(lead.id) || workspace.editedLeads?.includes(lead.id)) continue;
    merged.set(lead.id, lead);
  }
  const remoteCalls = Object.fromEntries(Object.entries(calls).filter(([id]) => !workspace.deletedLeads?.includes(id)).map(([id, call]) => {
    const local = workspace.calls[id];
    return [id, { ...call,
      ...(local?.customerResponse !== undefined ? { customerResponse: local.customerResponse } : {}),
      ...(local?.callbackAt !== undefined ? { callbackAt: local.callbackAt } : {}),
      ...(local?.previewUrl !== undefined ? { previewUrl: local.previewUrl } : {}),
      ...(local?.callLog !== undefined || call.callLog !== undefined ? { callLog: [...new Set([...(call.callLog ?? []), ...(local?.callLog ?? [])])].sort() } : {}),
    }];
  }));
  const localPending = Object.fromEntries(workspace.dirty.flatMap((id) => {
    const call = workspace.calls[id];
    return call ? [[id, call]] : [];
  }));
  return { ...workspace, leads: [...merged.values()], calls: { ...workspace.calls, ...remoteCalls, ...localPending } };
}

export function editLead(workspace: Workspace, lead: Lead): Workspace {
  return { ...workspace, leads: workspace.leads.map((l) => l.id === lead.id ? lead : l), editedLeads: [...new Set([...(workspace.editedLeads ?? []), lead.id])] };
}

/** Count unique accepted IDs, not Google's matching-result count. Merge precedence stays unchanged. */
export function mergeSearchResults(workspace: Workspace, leads: Lead[]) {
  const unique = [...new Map(leads.map((lead) => [lead.id, lead])).values()];
  const existing = new Set(workspace.leads.map((lead) => lead.id));
  const skipped = unique.filter((lead) => workspace.deletedLeads?.includes(lead.id) || workspace.editedLeads?.includes(lead.id)).length;
  const addedIds = unique.filter((lead) => !existing.has(lead.id) && !workspace.deletedLeads?.includes(lead.id) && !workspace.editedLeads?.includes(lead.id)).map((lead) => lead.id);
  return { workspace: mergeRemote(workspace, unique, {}), addedIds, added: addedIds.length, updated: unique.length - skipped - addedIds.length, skipped };
}
export function deleteLead(workspace: Workspace, id: string): Workspace {
  const calls = { ...workspace.calls };
  delete calls[id];
  return { ...workspace, leads: workspace.leads.filter((l) => l.id !== id), calls,
    dirty: workspace.dirty.filter((x) => x !== id),
    editedLeads: (workspace.editedLeads ?? []).filter((x) => x !== id),
    deletedLeads: [...new Set([...(workspace.deletedLeads ?? []), id])],
  };
}

/** Beispiel-Leads zum Ausprobieren: entfernen samt Testnotizen, eigene Leads bleiben unberührt. */
export function removeLeads(workspace: Workspace, ids: string[]): Workspace {
  return ids.reduce((next, id) => deleteLead(next, id), workspace);
}
export function addSampleLeads(workspace: Workspace, samples: Lead[]): Workspace {
  const ids = new Set(samples.map((lead) => lead.id));
  const existing = new Set(workspace.leads.map((lead) => lead.id));
  return { ...workspace, leads: [...workspace.leads, ...samples.filter((lead) => !existing.has(lead.id))],
    deletedLeads: (workspace.deletedLeads ?? []).filter((id) => !ids.has(id)) };
}

export function importWorkspaceFile(workspace: Workspace, value: unknown): Workspace {
  if (Array.isArray(value)) {
    const leads = legacyLeads(value);
    const calls: Record<string, CallState> = {};
    for (const row of value) {
      if (!record(row) || typeof row['id'] !== "string") continue;
      calls[row['id']] = { status: STATUSES.find((s) => s.id === row['call_status'])?.id ?? "new", note: typeof row['call_note'] === "string" ? row['call_note'] : "" };
    }
    return mergeRemote(workspace, leads, calls);
  }
  if (!record(value) || value['version'] !== 1 || !Array.isArray(value['leads']) || !value['leads'].every((lead) => isLead(lead) && validWebsite(lead)) || !record(value['calls']) || !Array.isArray(value['searches']) || !value['searches'].every(isSearch)) throw new Error("Keine gültige LocalLift-Sicherung oder frühere leads.json-Datei.");
  const restored = loadWorkspace({ getItem: (key) => key === KEY ? JSON.stringify(value) : null, setItem: () => {} });
  if (Object.keys(restored.calls).length !== Object.keys(value['calls']).length) throw new Error("Ungültige Gesprächsdaten; Import nicht ausgeführt.");
  const deletedLeads = [...new Set([...(workspace.deletedLeads ?? []), ...(restored.deletedLeads ?? [])])];
  const merged = mergeRemote({ ...workspace, deletedLeads }, restored.leads, restored.calls);
  return { ...merged, leads: merged.leads.filter((lead) => !deletedLeads.includes(lead.id)),
    calls: Object.fromEntries(Object.entries(merged.calls).filter(([id]) => !deletedLeads.includes(id))),
    editedLeads: [...new Set([...(workspace.editedLeads ?? []), ...(restored.editedLeads ?? [])])],
    dirty: [...new Set([...workspace.dirty, ...restored.dirty])].filter((id) => !deletedLeads.includes(id)),
    searches: [...new Map([...workspace.searches, ...restored.searches].map((job) => [JSON.stringify(job), job])).values()],
  };
}

// Called only by explicit user actions; no background retries or connectivity probes.
export async function requestJson<T>(url: string, options: RequestInit = {}, online = true, fetcher: typeof fetch = fetch): Promise<T> {
  if (!online) throw new Error("Keine Internetverbindung. Lokal gespeicherte Daten bleiben verfügbar.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetcher(url, { ...options, signal: controller.signal });
    const data: unknown = await response.json();
    if (!response.ok) throw new Error(record(data) && typeof data["detail"] === "string" ? data["detail"] : `Anfrage nicht ausgeführt (${response.status}).`);
    return data as T;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw new Error("Keine Antwort innerhalb von 15 Sekunden. Lokale Daten bleiben erhalten.");
    if (error instanceof TypeError) throw new Error("Suchdienst nicht erreichbar. Lokale Daten bleiben erhalten.");
    throw error;
  } finally { clearTimeout(timer); }
}