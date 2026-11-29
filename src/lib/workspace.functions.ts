import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { loadWorkspace } from "./local-workspace";

export const syncWorkspaceFile = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const raw = z.object({ version: z.literal(1), leads: z.array(z.unknown()).max(50000), calls: z.record(z.unknown()), dirty: z.array(z.string()), searches: z.array(z.unknown()), editedLeads: z.array(z.string()).optional(), deletedLeads: z.array(z.string()).optional() }).parse(input);
    const workspace = loadWorkspace({ getItem: (key) => key === "ll-workspace-v1" ? JSON.stringify(raw) : null, setItem: () => {} });
    if (raw.leads.length !== workspace.leads.length || raw.searches.length !== workspace.searches.length || Object.keys(raw.calls).length !== Object.keys(workspace.calls).length) throw new Error("Ungültige Sicherungsdaten.");
    return workspace;
  })
  .handler(async ({ data }) => {
    const { isLocalRuntime } = await import("./access.server");
    if (!isLocalRuntime(process.env['LOCALLIFT_LOCAL'] === "1")) return { ok: true as const, mode: "browser" as const };
    try {
      const { queuedWorkspaceSync } = await import("./workspace.server");
      const workspace = await queuedWorkspaceSync(data, process.env['LOCALLIFT_DATA_DIR'] ?? "data.local");
      return { ok: true as const, mode: "file" as const, workspace };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : "Lokale Datei nicht gespeichert; Browserdaten bleiben erhalten." };
    }
  });