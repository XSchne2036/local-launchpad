/** Local app schemes only: never send the user's file paths to a web redirect. */
export const MCP_DOWNLOAD_URL = "https://locallift.mrermin.de/locallift-mcp.mjs";

/** Downloads locallift-mcp.mjs once into ~/.locallift on first online start, then runs offline. */
export const MCP_BOOTSTRAP =
  `import("node:fs").then(async(f)=>{const p=await import("node:path"),o=await import("node:os"),u=await import("node:url"),d=p.join(o.homedir(),".locallift"),s=p.join(d,"locallift-mcp.mjs");if(!f.existsSync(s)){f.mkdirSync(d,{recursive:true});const r=await fetch("${MCP_DOWNLOAD_URL}");if(!r.ok)throw new Error("HTTP "+r.status);const t=s+".tmp";f.writeFileSync(t,await r.text(),"utf8");f.renameSync(t,s)}await import(u.pathToFileURL(s).href)}).catch(e=>{process.stderr.write(String(e)+"\\n");process.exit(1)})`;

function base64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let result = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] ?? 0, b = bytes[i + 1] ?? 0, c = bytes[i + 2] ?? 0;
    result += alphabet[a >> 2] ?? "";
    result += alphabet[((a & 3) << 4) | (b >> 4)] ?? "";
    result += i + 1 < bytes.length ? alphabet[((b & 15) << 2) | (c >> 6)] : "=";
    result += i + 2 < bytes.length ? alphabet[c & 63] : "=";
  }
  return result;
}

function buildLinks(args: string[]) {
  const config = { command: "node", args };
  const encoded = encodeURIComponent(base64(JSON.stringify(config)));
  return {
    lmstudio: `lmstudio://add_mcp?name=locallift&config=${encoded}`,
    cursor: `cursor://anysphere.cursor-deeplink/mcp/install?name=locallift&config=${encoded}`,
    vscode: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: "locallift", type: "stdio", ...config }))}`,
    json: JSON.stringify({ mcpServers: { locallift: config } }, null, 2),
  };
}

const isAbsolutePath = (path: string) => /^(\/|[A-Za-z]:[\\/])/.test(path) && !/[\r\n\0]/.test(path);

export function mcpQuickInstallLinks(workspacePath = "") {
  const workspace = workspacePath.trim();
  if (workspace && (!isAbsolutePath(workspace) || !workspace.endsWith(".json"))) return null;
  const args = workspace ? ["-e", MCP_BOOTSTRAP, "--", "--file", workspace] : ["-e", MCP_BOOTSTRAP];
  return buildLinks(args);
}

export function mcpInstallLinks(serverPath: string, workspacePath: string) {
  const server = serverPath.trim(), workspace = workspacePath.trim();
  if (!isAbsolutePath(server) || !isAbsolutePath(workspace) || !server.endsWith(".mjs") || !workspace.endsWith(".json")) return null;
  return buildLinks([server, "--file", workspace]);
}