import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const pythonCmd = process.platform === "win32" ? "python" : "python3";

describe("hook stdin UTF-8 decoding", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "trellis-hook-utf8-"));
    fs.mkdirSync(path.join(tmpDir, ".trellis"), { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function run(relativePath: string, input: object) {
    return spawnSync(
      pythonCmd,
      [
        "-c",
        "import runpy, sys; sys.stdout.reconfigure(encoding='utf-8', errors='replace'); runpy.run_path(sys.argv[1], run_name='__main__')",
        path.join(packageRoot, relativePath),
      ],
      {
        cwd: tmpDir,
        input: JSON.stringify(input),
        encoding: "utf-8",
        env: { ...process.env, PYTHONIOENCODING: "ascii" },
      },
    );
  }

  it("decodes shared hook and statusline JSON independently of locale", () => {
    const shell = run(
      "src/templates/shared-hooks/inject-shell-session-context.py",
      {
        hook_event_name: "beforeShellExecution",
        conversation_id: "utf8-session",
        cwd: tmpDir,
        command: "echo 测试质量",
      },
    );
    expect(shell.status, shell.stderr).toBe(0);

    const statusline = run("src/templates/claude/hooks/statusline.py", {
      model: { display_name: "中文模型" },
      context_window: { used_percentage: 1 },
      cost: { total_duration_ms: 0 },
    });
    expect(statusline.status, statusline.stderr).toBe(0);
    expect(statusline.stdout).toContain("中文模型");
  });
});
