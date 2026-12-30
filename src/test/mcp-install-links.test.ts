import { describe, expect, it } from "vitest";
import { MCP_BOOTSTRAP, mcpInstallLinks, mcpQuickInstallLinks } from "../lib/mcp-install-links";

describe("local MCP install buttons", () => {
  it("provides immediately usable install links without requiring any file paths", () => {
    const links = mcpQuickInstallLinks();
    expect(links).not.toBeNull();
    for (const link of [links!.lmstudio, links!.cursor]) {
      const config = JSON.parse(Buffer.from(new URL(link).searchParams.get("config")!, "base64").toString("utf8"));
      expect(config).toEqual({ command: "node", args: ["-e", MCP_BOOTSTRAP] });
      expect(new URL(link).searchParams.get("name")).toBe("locallift");
    }
    const vsConfig = JSON.parse(decodeURIComponent(links!.vscode.split("?")[1]!));
    expect(vsConfig).toEqual({ name: "locallift", type: "stdio", command: "node", args: ["-e", MCP_BOOTSTRAP] });
  });
  it("supports an optional custom workspace file with the one-click bootstrap", () => {
    const links = mcpQuickInstallLinks("/Users/Björn/workspace.json");
    expect(links).not.toBeNull();
    const config = JSON.parse(Buffer.from(new URL(links!.lmstudio).searchParams.get("config")!, "base64").toString("utf8"));
    expect(config).toEqual({ command: "node", args: ["-e", MCP_BOOTSTRAP, "--", "--file", "/Users/Björn/workspace.json"] });
    expect(mcpQuickInstallLinks("~/workspace.json")).toBeNull();
    expect(mcpQuickInstallLinks("/Users/Björn/notes.txt")).toBeNull();
  });
  it("keeps Unicode and spaces in the LM Studio and Cursor local configuration", () => {
    const links = mcpInstallLinks("/Users/Björn/Local Lift/locallift-mcp.mjs", "/Users/Björn/workspace.json");
    expect(links).not.toBeNull();
    for (const link of [links!.lmstudio, links!.cursor]) {
      const config = JSON.parse(Buffer.from(new URL(link).searchParams.get("config")!, "base64").toString("utf8"));
      expect(config).toEqual({ command: "node", args: ["/Users/Björn/Local Lift/locallift-mcp.mjs", "--file", "/Users/Björn/workspace.json"] });
      expect(new URL(link).searchParams.get("name")).toBe("locallift");
    }
  });
  it("provides VS Code's stdio configuration with exact Windows paths", () => {
    const links = mcpInstallLinks("C:\\Users\\Alex\\locallift-mcp.mjs", "C:\\Users\\Alex\\workspace.json")!;
    const config = JSON.parse(decodeURIComponent(links.vscode.split("?")[1]!));
    expect(config).toEqual({ name: "locallift", type: "stdio", command: "node", args: ["C:\\Users\\Alex\\locallift-mcp.mjs", "--file", "C:\\Users\\Alex\\workspace.json"] });
    expect(links.vscode.startsWith("vscode:mcp/install?")).toBe(true);
  });
  it("does not offer an install link for missing or relative paths or wrong files", () => {
    for (const [server, workspace] of [["", ""], ["~/locallift-mcp.mjs", "/workspace.json"], ["/server.js", "/workspace.json"], ["/server.mjs", "workspace.json"], ["/server.mjs", "/data.txt"], ["/server\n.mjs", "/workspace.json"]]) {
      expect(mcpInstallLinks(server!, workspace!)).toBeNull();
    }
  });
});