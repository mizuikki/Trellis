import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const taskContextPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src/templates/trellis/scripts/common/task_context.py",
);
const taskScriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src/templates/trellis/scripts/task.py",
);

interface PythonInvocation {
  command: string;
  prefixArgs: string[];
}

function findPython(): PythonInvocation | undefined {
  const candidates: PythonInvocation[] =
    process.platform === "win32"
      ? [
          { command: "python", prefixArgs: [] },
          { command: "python3", prefixArgs: [] },
          { command: "py", prefixArgs: ["-3"] },
        ]
      : [
          { command: "python3", prefixArgs: [] },
          { command: "python", prefixArgs: [] },
        ];
  return candidates.find(
    ({ command, prefixArgs }) =>
      spawnSync(command, [...prefixArgs, "--version"], {
        encoding: "utf-8",
      }).status === 0,
  );
}

const PYTHON = findPython();

describe.skipIf(!PYTHON)("task_context.py Python compatibility", () => {
  function validateTask(root: string, taskDir: string) {
    if (!PYTHON) throw new Error("Python interpreter probe was skipped");
    return spawnSync(
      PYTHON.command,
      [...PYTHON.prefixArgs, taskScriptPath, "validate", taskDir],
      { cwd: root, encoding: "utf-8" },
    );
  }

  it("avoids nested multiline f-strings rejected by Python 3.9", () => {
    const source = fs.readFileSync(taskContextPath, "utf-8");
    expect(source.match(/f"[ ]{2}\{colored\(f'[^'\n]*'\s*\n\s*f?'/g) ?? []).toHaveLength(0);
  });

  it("validates an archived task against its archive copy", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "trellis-archive-context-"));
    const taskName = "08-01-complete";
    const taskDir = path.join(
      root,
      ".trellis",
      "tasks",
      "archive",
      "2026-08",
      taskName,
    );
    fs.mkdirSync(taskDir, { recursive: true });
    fs.writeFileSync(path.join(taskDir, "prd.md"), "# Archived\n", "utf-8");
    fs.writeFileSync(
      path.join(taskDir, "implement.jsonl"),
      JSON.stringify({ file: `.trellis/tasks/${taskName}/prd.md` }) + "\n",
      "utf-8",
    );
    fs.writeFileSync(path.join(taskDir, "check.jsonl"), "", "utf-8");

    try {
      const result = validateTask(root, taskDir);
      expect(result.error).toBeUndefined();
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout).toContain("All validations passed");
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("rejects traversal in an archived task self-reference", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "trellis-archive-context-"));
    const taskName = "08-01-complete";
    const taskDir = path.join(
      root,
      ".trellis",
      "tasks",
      "archive",
      "2026-08",
      taskName,
    );
    fs.mkdirSync(taskDir, { recursive: true });
    fs.writeFileSync(path.join(taskDir, "prd.md"), "# Archived\n", "utf-8");
    fs.writeFileSync(
      path.join(taskDir, "implement.jsonl"),
      JSON.stringify({ file: `.trellis/tasks/${taskName}/../prd.md` }) + "\n",
      "utf-8",
    );
    fs.writeFileSync(path.join(taskDir, "check.jsonl"), "", "utf-8");

    try {
      const result = validateTask(root, taskDir);
      expect(result.error).toBeUndefined();
      expect(result.status, result.stderr).toBe(1);
      expect(result.stdout).toContain("File not found");
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
