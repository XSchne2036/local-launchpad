/** Local app schemes only: never send the user's file paths to a web redirect. */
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

export function mcpInstallLinks(serverPath: string, workspacePath: string) {
  const server = serverPath.trim(), workspace = workspacePath.trim();
  const absolute = (path: string) => /^(\/|[A-Za-z]:[\\/])/.test(path) && !/[\r\n\0]/.test(path);
  if (!absolute(server) || !absolute(workspace) || !server.endsWith(".mjs") || !workspace.endsWith(".json")) return null;
  const config = { command: "node", args: [server, "--file", workspace] };
  const encoded = encodeURIComponent(base64(JSON.stringify(config)));
  return {
    lmstudio: `lmstudio://add_mcp?name=locallift&config=${encoded}`,
    cursor: `cursor://anysphere.cursor-deeplink/mcp/install?name=locallift&config=${encoded}`,
    vscode: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: "locallift", type: "stdio", ...config }))}`,
    json: JSON.stringify({ mcpServers: { locallift: config } }, null, 2),
  };
}