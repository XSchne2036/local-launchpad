import { readFile, mkdir, writeFile, rename } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { mergeRemote, importWorkspaceFile, STATUSES, type Workspace, type CallState } from "./local-workspace";
import { legacyLeads } from "./places";

async function readJson(path: string): Promise<unknown | null> {
  try { return JSON.parse(await readFile(path, "utf8")); }
  catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return null;
    throw new Error("Lokale Datendatei konnte nicht gelesen werden. Sie wurde nicht überschrieben.");
  }
}

export async function syncLocalWorkspace(snapshot: Workspace, directory: string): Promise<Workspace> {
  const file = resolve(directory, "workspace.json");
  const stored = await readJson(file);
  let remote = stored ? importWorkspaceFile({ version: 1, leads: [], calls: {}, dirty: [], searches: [] }, stored) : null;
  if (stored && (!remote || typeof stored !== "object" || !('version' in stored) || stored.version !== 1)) {
    throw new Error("Lokale Datendatei hat ein unbekanntes Format. Sie wurde nicht überschrieben.");
  }
  if (!remote) {
    const legacy = await readJson(resolve(directory, "../backend/data/leads.json"));
    const leads = legacy ? legacyLeads(legacy) : [];
    const calls: Record<string, CallState> = {};
    if (Array.isArray(legacy)) for (const row of legacy) {
      if (!row || typeof row !== "object" || typeof row.id !== "string") continue;
      calls[row.id] = { status: STATUSES.find((s) => s.id === row.call_status)?.id ?? "new", note: typeof row.call_note === "string" ? row.call_note : "" };
    }
    remote = { version: 1, leads, calls, dirty: [], searches: [] };
  }
  const combined = {
    ...snapshot,
    deletedLeads: [...new Set([...(remote.deletedLeads ?? []), ...(snapshot.deletedLeads ?? [])])],
    editedLeads: [...new Set([...(remote.editedLeads ?? []), ...(snapshot.editedLeads ?? [])])],
  };
  // Local pending calls always win; remote overrides/tombstones remain effective.
  let merged = mergeRemote({ ...combined, editedLeads: snapshot.editedLeads ?? [] }, remote.leads, remote.calls);
  merged = { ...merged, editedLeads: combined.editedLeads, leads: merged.leads.filter((lead) => !combined.deletedLeads.includes(lead.id)),
    searches: [...new Map([...remote.searches, ...snapshot.searches].map((job) => [JSON.stringify(job), job])).values()], dirty: [],
  };
  for (const id of combined.deletedLeads) delete merged.calls[id];
  await mkdir(dirname(file), { recursive: true });
  const temporary = `${file}.${crypto.randomUUID()}.tmp`;
  await writeFile(temporary, JSON.stringify(merged, null, 2), { encoding: "utf8", mode: 0o600 });
  await rename(temporary, file);
  return merged;
}

// Serialize explicit disk syncs within one local application process.
let pending: Promise<unknown> = Promise.resolve();
export function queuedWorkspaceSync(snapshot: Workspace, directory: string): Promise<Workspace> {
  const next = pending.then(() => syncLocalWorkspace(snapshot, directory));
  pending = next.catch(() => undefined);
  return next;
}