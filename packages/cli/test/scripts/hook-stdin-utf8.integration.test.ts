import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { getAllScripts } from "../../src/templates/trellis/index.js";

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

  it("decodes native SubagentStart JSON independently of locale", () => {
    fs.mkdirSync(path.join(tmpDir, ".git"), { recursive: true });
    for (const [relativePath, content] of getAllScripts()) {
      const scriptPath = path.join(tmpDir, ".trellis", "scripts", relativePath);
      fs.mkdirSync(path.dirname(scriptPath), { recursive: true });
      fs.writeFileSync(scriptPath, content, "utf-8");
    }

    const taskDir = path.join(tmpDir, ".trellis", "tasks", "utf8-task");
    fs.mkdirSync(taskDir, { recursive: true });
    fs.writeFileSync(
      path.join(taskDir, "task.json"),
      JSON.stringify({ title: "UTF-8 task", status: "in_progress" }),
      "utf-8",
    );
    const sessionsDir = path.join(tmpDir, ".trellis", ".runtime", "sessions");
    fs.mkdirSync(sessionsDir, { recursive: true });
    fs.writeFileSync(
      path.join(sessionsDir, "codex_utf8-session.json"),
      JSON.stringify({
        current_task: ".trellis/tasks/utf8-task",
        platform: "codex",
      }),
      "utf-8",
    );

    const subagent = run(
      "src/templates/shared-hooks/inject-subagent-context.py",
      {
        hook_event_name: "SubagentStart",
        agent_type: "trellis-research",
        session_id: "utf8-session",
        cwd: tmpDir,
        prompt: "研究中文输入",
      },
    );
    expect(subagent.status, subagent.stderr).toBe(0);
    const output = JSON.parse(subagent.stdout) as {
      hookSpecificOutput?: {
        hookEventName?: string;
        additionalContext?: string;
      };
    };
    expect(output.hookSpecificOutput?.hookEventName).toBe("SubagentStart");
    expect(output.hookSpecificOutput?.additionalContext).toContain(
      "Active task: .trellis/tasks/utf8-task",
    );
  });
});
