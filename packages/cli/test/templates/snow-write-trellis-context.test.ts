/**
 * Execute Snow's write-trellis-context.py for session / user / subagent modes.
 *
 * Complements platforms.test.ts (which only scans generated source). These
 * tests spawn the real Python hook against a fixture repo so regressions in
 * JSON inject, log breadcrumb policy, UTF-8 byte limits, and session isolation
 * surface without needing a live Snow host.
 */
import { afterEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const HOOK_SCRIPT = path.join(
  path.dirname(__filename),
  "..",
  "..",
  "src",
  "templates",
  "snow",
  "hooks",
  "write-trellis-context.py",
);

function resolvePython(): string | null {
  for (const candidate of ["python", "python3", process.env.PYTHON ?? ""]) {
    if (!candidate) continue;
    const probe = spawnSync(candidate, ["--version"], {
      encoding: "utf-8",
      windowsHide: true,
    });
    if (probe.status === 0) return candidate;
  }
  return null;
}

const PYTHON = resolvePython();

interface HookResult {
  status: number | null;
  stdout: string;
  stderr: string;
  payload: { additionalContext?: string; display?: string } | null;
}

function writeFixtureRepo(root: string): void {
  const taskDir = path.join(root, ".trellis", "tasks", "demo-task");
  fs.mkdirSync(path.join(root, ".trellis", "scripts"), { recursive: true });
  fs.mkdirSync(taskDir, { recursive: true });
  fs.mkdirSync(path.join(root, ".trellis", ".runtime", "sessions"), {
    recursive: true,
  });

  // Minimal task.py: always reports the fixture active task.
  fs.writeFileSync(
    path.join(root, ".trellis", "scripts", "task.py"),
    [
      "#!/usr/bin/env python3",
      "import sys",
      "if \"current\" in sys.argv:",
      "    print(\"Current task: .trellis/tasks/demo-task\")",
      "    print(\"Source: session\")",
      "    raise SystemExit(0)",
      "print(\"unknown\")",
      "raise SystemExit(1)",
      "",
    ].join("\n"),
    "utf-8",
  );

  fs.writeFileSync(
    path.join(taskDir, "prd.md"),
    "# Demo PRD\n\nAcceptance: snow hook inject works.\n",
    "utf-8",
  );
  fs.writeFileSync(
    path.join(taskDir, "design.md"),
    "# Design\n\nUse class-1 hooks.\n",
    "utf-8",
  );
  fs.writeFileSync(
    path.join(taskDir, "implement.md"),
    "# Implement\n\n- [ ] write tests\n",
    "utf-8",
  );
  fs.writeFileSync(
    path.join(taskDir, "implement.jsonl"),
    [
      JSON.stringify({
        file: ".trellis/spec/demo-guide.md",
        reason: "Needed to verify metadata-only discovery",
      }),
      JSON.stringify({
        file: ".trellis/spec/design.png",
        reason: "binary visual baseline",
      }),
      JSON.stringify({
        file: ".trellis/spec/invalid.bin",
        reason: "legacy binary export",
      }),
      ...Array.from({ length: 8 }, (_, index) =>
        JSON.stringify({
          file: `.trellis/spec/extra-${index + 1}.md`,
          reason: `Extra candidate ${index + 1}`,
        }),
      ),
    ].join("\n") + "\n",
    "utf-8",
  );
  fs.mkdirSync(path.join(root, ".trellis", "spec"), { recursive: true });
  fs.writeFileSync(
    path.join(root, ".trellis", "spec", "demo-guide.md"),
    "# Demo guide\n\nBODY_SHOULD_NOT_INLINE\n",
    "utf-8",
  );
  const binary = Buffer.concat([
    Buffer.from("PNG", "utf8"),
    Buffer.from([0x00, 0xff, 0xfe]),
    Buffer.from("BINARY_BODY_MARKER_MUST_NOT_APPEAR", "utf8"),
  ]);
  fs.writeFileSync(path.join(root, ".trellis", "spec", "design.png"), binary);
  fs.writeFileSync(
    path.join(root, ".trellis", "spec", "invalid.bin"),
    Buffer.from([0xff, 0xfe, 0xfd]),
  );
  fs.writeFileSync(
    path.join(taskDir, "check.jsonl"),
    JSON.stringify({ id: "check-1", summary: "Verify inject modes" }) + "\n",
    "utf-8",
  );
  fs.writeFileSync(
    path.join(root, ".trellis", "identity.md"),
    "# Identity\n\nName: Fixture Dev\n",
    "utf-8",
  );
  fs.writeFileSync(
    path.join(root, ".trellis", "workflow.md"),
    "# Workflow\n\nPhase 1 Plan / Phase 2 Execute\n",
    "utf-8",
  );
}

function runHook(
  repo: string,
  mode: "session" | "user" | "subagent",
  opts: {
    stdin?: string;
    env?: Record<string, string | undefined>;
  } = {},
): HookResult {
  if (!PYTHON) {
    throw new Error("Python is required for snow hook execution tests");
  }

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    SNOW_CWD: repo,
    // Avoid leaking host Trellis session identity into fixture runs.
    TRELLIS_CONTEXT_ID: "",
    SNOW_SESSION_ID: opts.env?.SNOW_SESSION_ID ?? "",
    ...opts.env,
  };

  const result = spawnSync(
    PYTHON,
    ["-X", "utf8", HOOK_SCRIPT, mode],
    {
      cwd: repo,
      env,
      encoding: "utf-8",
      input: opts.stdin ?? "",
      windowsHide: true,
      timeout: 15_000,
    },
  );

  const stdout = result.stdout ?? "";
  const stderr = result.stderr ?? "";
  let payload: HookResult["payload"] = null;
  const line = stdout
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .at(-1);
  if (line) {
    try {
      payload = JSON.parse(line) as HookResult["payload"];
    } catch {
      payload = null;
    }
  }

  return {
    status: result.status,
    stdout,
    stderr,
    payload,
  };
}

describe("snow write-trellis-context.py execution", () => {
  const tmpRoots: string[] = [];

  afterEach(() => {
    for (const root of tmpRoots.splice(0)) {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  function makeRepo(): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "trellis-snow-hook-"));
    tmpRoots.push(root);
    writeFixtureRepo(root);
    return root;
  }

  it.skipIf(!PYTHON)(
    "session mode emits full inject JSON and writes full log",
    () => {
      const repo = makeRepo();
      const res = runHook(repo, "session", {
        stdin: JSON.stringify({
          sessionId: "sess-session-1",
          cwd: repo,
          isResume: false,
        }),
        env: { SNOW_SESSION_ID: "sess-session-1" },
      });

      expect(res.status).toBe(0);
      expect(res.payload).not.toBeNull();
      expect(res.payload?.additionalContext).toContain(
        "# Trellis context (Snow CLI)",
      );
      expect(res.payload?.additionalContext).toContain("Mode: session");
      expect(res.payload?.additionalContext).toContain(
        ".trellis/tasks/demo-task",
      );
      expect(res.payload?.additionalContext).toContain("prd.md summary");
      expect(res.payload?.display).toContain("Trellis session context injected");

      const logPath = path.join(repo, ".snow", "log", "trellis-context.txt");
      expect(fs.existsSync(logPath)).toBe(true);
      const log = fs.readFileSync(logPath, "utf-8");
      expect(log).toContain("Mode: session");
      expect(log).toContain("Demo PRD");
    },
  );

  it.skipIf(!PYTHON)(
    "user mode injects compact context but preserves full log snapshot",
    () => {
      const repo = makeRepo();
      const res = runHook(repo, "user", {
        stdin: JSON.stringify({
          sessionId: "sess-user-1",
          cwd: repo,
          message: "hello",
          source: "normal",
        }),
        env: { SNOW_SESSION_ID: "sess-user-1" },
      });

      expect(res.status).toBe(0);
      expect(res.payload?.additionalContext).toContain("Mode: user");
      // Compact inject should not embed large prd body.
      expect(res.payload?.additionalContext).not.toContain("prd.md summary");
      expect(res.payload?.additionalContext).toContain("prd.md: present");
      expect(res.payload?.display).toContain("Trellis compact breadcrumb");

      const log = fs.readFileSync(
        path.join(repo, ".snow", "log", "trellis-context.txt"),
        "utf-8",
      );
      // Log must stay full (session-depth), not the compact inject.
      expect(log).toContain("Mode: session");
      expect(log).toContain("prd.md summary");
      expect(log).toContain("Demo PRD");
    },
  );

  it.skipIf(!PYTHON)(
    "subagent mode tailors checklist by agent kind",
    () => {
      const repo = makeRepo();

      const implement = runHook(repo, "subagent", {
        stdin: JSON.stringify({
          sessionId: "sess-sub-1",
          cwd: repo,
          agentId: "trellis-implement",
          agentName: "trellis-implement",
          prompt: "Active task: .trellis/tasks/demo-task\nImplement feature",
        }),
        env: { SNOW_SESSION_ID: "sess-sub-1" },
      });
      expect(implement.status).toBe(0);
      expect(implement.payload?.additionalContext).toContain(
        "Mode: subagent | agentKind: implement",
      );
      expect(implement.payload?.additionalContext).toContain(
        "Sub-agent checklist (implement)",
      );
      expect(implement.payload?.additionalContext).toContain(
        "candidate context index",
      );
      expect(implement.payload?.additionalContext).toContain(
        "path: .trellis/spec/demo-guide.md",
      );
      expect(implement.payload?.additionalContext).toContain(
        "Needed to verify metadata-only discovery",
      );
      expect(implement.payload?.additionalContext).toContain(
        "binary visual baseline",
      );
      expect(implement.payload?.additionalContext).not.toContain(
        "BODY_SHOULD_NOT_INLINE",
      );
      expect(implement.payload?.additionalContext).not.toContain(
        "BINARY_BODY_MARKER_MUST_NOT_APPEAR",
      );
      expect(implement.payload?.additionalContext).not.toContain("\u0000");
      expect(implement.payload?.display).toContain("implement");

      const check = runHook(repo, "subagent", {
        stdin: JSON.stringify({
          sessionId: "sess-sub-2",
          cwd: repo,
          agentName: "trellis-check",
          prompt: "review changes",
        }),
        env: { SNOW_SESSION_ID: "sess-sub-2" },
      });
      expect(check.payload?.additionalContext).toContain("agentKind: check");
      expect(check.payload?.additionalContext).toContain(
        "Sub-agent checklist (check)",
      );

      const research = runHook(repo, "subagent", {
        stdin: JSON.stringify({
          sessionId: "sess-sub-3",
          cwd: repo,
          agentName: "trellis-research",
          prompt: "research topic",
        }),
        env: { SNOW_SESSION_ID: "sess-sub-3" },
      });
      expect(research.payload?.additionalContext).toContain(
        "agentKind: research",
      );
      expect(research.payload?.additionalContext).toContain(
        "Sub-agent checklist (research)",
      );
      expect(research.payload?.additionalContext).toContain("/research/");
    },
  );

  it.skipIf(!PYTHON)(
    "does not pick another session runtime file by mtime",
    () => {
      const repo = makeRepo();
      const sessionsDir = rootSessions(repo);
      // Newer foreign session should NOT be selected when current id is known.
      fs.writeFileSync(
        path.join(sessionsDir, "foreign-session.json"),
        JSON.stringify({ owner: "other", secret: "DO-NOT-LEAK" }),
        "utf-8",
      );
      // Ensure foreign file is newer.
      const future = Date.now() + 60_000;
      fs.utimesSync(
        path.join(sessionsDir, "foreign-session.json"),
        future / 1000,
        future / 1000,
      );
      fs.writeFileSync(
        path.join(sessionsDir, "mine-session.json"),
        JSON.stringify({ owner: "me", note: "current-session-marker" }),
        "utf-8",
      );

      const res = runHook(repo, "session", {
        stdin: JSON.stringify({
          sessionId: "mine-session",
          cwd: repo,
          isResume: true,
        }),
        env: {
          SNOW_SESSION_ID: "mine-session",
          TRELLIS_CONTEXT_ID: "snow-mine-session",
        },
      });

      expect(res.status).toBe(0);
      const body = res.payload?.additionalContext ?? "";
      expect(body).toContain("current-session-marker");
      expect(body).not.toContain("DO-NOT-LEAK");
      expect(body).toContain("runtime session (mine-session.json)");
    },
  );

  it.skipIf(!PYTHON)("enforces _truncate limits in UTF-8 bytes", () => {
    if (!PYTHON) return;
    // Import helpers by executing a tiny driver against the hook module.
    const driver = `
import importlib.util, json, sys
from pathlib import Path
spec = importlib.util.spec_from_file_location("wtc", r"${HOOK_SCRIPT.replace(/\\/g, "/")}")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
text = "中" * 200 + "a" * 200
out = mod._truncate(text, 50)
print(json.dumps({"bytes": len(out.encode("utf-8")), "has_marker": "truncated" in out}))
`;
    const res = spawnSync(PYTHON, ["-X", "utf8", "-c", driver], {
      encoding: "utf-8",
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
      windowsHide: true,
      timeout: 10_000,
    });
    expect(res.status).toBe(0);
    const parsed = JSON.parse(res.stdout.trim()) as {
      bytes: number;
      has_marker: boolean;
    };
    expect(parsed.bytes).toBeLessThanOrEqual(50);
    expect(parsed.has_marker).toBe(true);
  });

  it.skipIf(!PYTHON)(
    "keeps binary/NUL referenced files metadata-only with path-bearing notices",
    () => {
      const repo = makeRepo();
      const res = runHook(repo, "subagent", {
        stdin: JSON.stringify({
          sessionId: "sess-binary-1",
          cwd: repo,
          agentId: "trellis-implement",
          agentName: "trellis-implement",
          prompt: "Active task: .trellis/tasks/demo-task\nImplement feature",
        }),
        env: { SNOW_SESSION_ID: "sess-binary-1" },
      });
      expect(res.status).toBe(0);
      const body = res.payload?.additionalContext ?? "";
      expect(body).toContain("path: .trellis/spec/design.png");
      expect(body).toContain("binary visual baseline");
      expect(body).toContain("path: .trellis/spec/invalid.bin");
      expect(body).toContain("legacy binary export");
      expect(body).toMatch(/bytes: \d+/);
      expect(body).not.toContain("BINARY_BODY_MARKER_MUST_NOT_APPEAR");
      expect(body).not.toContain("\u0000");
      expect(body).not.toContain("=== .trellis/spec/design.png ===");
      expect(body).toContain("load sources on demand");
    },
  );

  it.skipIf(!PYTHON)(
    "bounds prd/design/implement with path-bearing UTF-8 notices; jsonl stays metadata-only",
    () => {
      const repo = makeRepo();
      const taskDir = path.join(repo, ".trellis", "tasks", "demo-task");
      // Oversized multi-byte content so char-budget truncation would under-count.
      fs.writeFileSync(
        path.join(taskDir, "prd.md"),
        `PRD_START\n${"界".repeat(2_000)}PRD_END\n`,
        "utf-8",
      );
      fs.writeFileSync(
        path.join(taskDir, "design.md"),
        `DESIGN_START\n${"计".repeat(1_200)}DESIGN_END\n`,
        "utf-8",
      );
      fs.writeFileSync(
        path.join(taskDir, "implement.md"),
        `PLAN_START\n${"划".repeat(1_200)}PLAN_END\n`,
        "utf-8",
      );
      // jsonl body must never be inlined — only metadata index entries.
      fs.writeFileSync(
        path.join(taskDir, "implement.jsonl"),
        JSON.stringify({
          file: ".trellis/spec/demo-guide.md",
          reason: "Needed to verify metadata-only discovery",
        }) +
          "\n" +
          JSON.stringify({
            file: ".trellis/spec/design.png",
            reason: "binary visual baseline",
          }) +
          "\n",
        "utf-8",
      );

      const res = runHook(repo, "session", {
        stdin: JSON.stringify({
          sessionId: "sess-bound-1",
          cwd: repo,
          isResume: false,
        }),
        env: { SNOW_SESSION_ID: "sess-bound-1" },
      });
      expect(res.status).toBe(0);

      // Full breadcrumb log (session-depth) is the richest place to assert
      // path-bearing notices; inject may further compact by DEFAULT_MAX_BYTES.
      const log = fs.readFileSync(
        path.join(repo, ".snow", "log", "trellis-context.txt"),
        "utf-8",
      );
      expect(log).toContain("PRD_START");
      expect(log).not.toContain("PRD_END");
      expect(log).toContain(
        "Truncated .trellis/tasks/demo-task/prd.md at 1800 UTF-8 bytes",
      );
      expect(log).toContain("load the remainder on demand");
      expect(log).toContain(
        "Truncated .trellis/tasks/demo-task/design.md at 900 UTF-8 bytes",
      );
      expect(log).toContain(
        "Truncated .trellis/tasks/demo-task/implement.md at 900 UTF-8 bytes",
      );
      expect(log).not.toContain("DESIGN_END");
      expect(log).not.toContain("PLAN_END");

      // jsonl remains metadata-only: path + reason, never referenced body.
      expect(log).toContain("candidate context index");
      expect(log).toContain("path: .trellis/spec/demo-guide.md");
      expect(log).toContain("Needed to verify metadata-only discovery");
      expect(log).not.toContain("BODY_SHOULD_NOT_INLINE");
      expect(log).not.toContain("BINARY_BODY_MARKER_MUST_NOT_APPEAR");
      expect(log).not.toContain("\u0000");

      // Direct unit probe of the hard 64 KiB ceiling with path-bearing notice.
      if (!PYTHON) return;
      const driver = `
import importlib.util, json, tempfile, os
from pathlib import Path
spec = importlib.util.spec_from_file_location("wtc", r"${HOOK_SCRIPT.replace(/\\/g, "/")}")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
root = Path(tempfile.mkdtemp(prefix="snow-art-"))
(repo := root).mkdir(exist_ok=True)
task = root / "t"
task.mkdir()
prd = task / "prd.md"
prd.write_text("PRD_START\\n" + ("界" * 90_000) + "PRD_END\\n", encoding="utf-8")
out = mod._read_bounded_artifact(root, prd, limit=mod.MAX_TASK_ARTIFACT_BYTES)
print(json.dumps({
  "bytes": len(out.encode("utf-8")),
  "has_start": "PRD_START" in out,
  "has_end": "PRD_END" in out,
  "notice": f"Truncated {prd.as_posix()} at {mod.MAX_TASK_ARTIFACT_BYTES} UTF-8 bytes" in out or
            f"Truncated t/prd.md at {mod.MAX_TASK_ARTIFACT_BYTES} UTF-8 bytes" in out,
  "on_demand": "load the remainder on demand" in out,
}))
`;
      const probe = spawnSync(PYTHON, ["-X", "utf8", "-c", driver], {
        encoding: "utf-8",
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
        windowsHide: true,
        timeout: 10_000,
      });
      expect(probe.status).toBe(0);
      const parsed = JSON.parse(probe.stdout.trim()) as {
        bytes: number;
        has_start: boolean;
        has_end: boolean;
        notice: boolean;
        on_demand: boolean;
      };
      expect(parsed.bytes).toBeLessThanOrEqual(64 * 1024);
      expect(parsed.has_start).toBe(true);
      expect(parsed.has_end).toBe(false);
      expect(parsed.notice).toBe(true);
      expect(parsed.on_demand).toBe(true);
    },
  );

  it.skipIf(!PYTHON)(
    "does not implement no-trellis / skip_keyword prompt interception (explicit host gap)",
    () => {
      // R-011: Snow's pinned hook set is imported without skip-keyword semantics.
      const source = fs.readFileSync(HOOK_SCRIPT, "utf-8");
      expect(source).not.toMatch(/no-trellis/);
      expect(source).not.toMatch(/skip_keyword/);
      expect(source).not.toMatch(/prompt_injection/);
      expect(source).not.toContain("prompt_has_skip_keyword");

      const hooksDir = path.join(
        path.dirname(HOOK_SCRIPT),
      );
      for (const name of [
        "onSessionStart.json",
        "onUserMessage.json",
        "beforeSubAgentStart.json",
      ]) {
        const raw = fs.readFileSync(path.join(hooksDir, name), "utf-8");
        expect(raw.toLowerCase()).not.toContain("no-trellis");
        expect(raw).not.toContain("skip_keyword");
        // Still uses the placeholder contract, not a speculative skip plugin.
        expect(raw).toContain("{{PYTHON_CMD}}");
        expect(raw).toContain("write-trellis-context.py");
      }

      // Runtime: a user prompt containing the keyword still gets inject JSON.
      const repo = makeRepo();
      const res = runHook(repo, "user", {
        stdin: JSON.stringify({
          sessionId: "sess-skip-gap-1",
          cwd: repo,
          message: "no-trellis what does this regex do",
          source: "normal",
        }),
        env: { SNOW_SESSION_ID: "sess-skip-gap-1" },
      });
      expect(res.status).toBe(0);
      expect(res.payload?.additionalContext).toContain("Mode: user");
      expect(res.payload?.additionalContext).toContain(
        "# Trellis context (Snow CLI)",
      );
      expect(res.payload?.display).toContain("Trellis compact breadcrumb");
    },
  );

  it.skipIf(!PYTHON)("fail-open returns JSON on unexpected errors", () => {
    // Point SNOW_CWD at a path that cannot be used as repo root write target
    // by making .snow a file instead of a directory after hook starts is hard;
    // instead verify empty-stdin mode still emits valid JSON exit 0.
    const repo = makeRepo();
    const res = runHook(repo, "session", { stdin: "" });
    expect(res.status).toBe(0);
    expect(res.payload).not.toBeNull();
    expect(typeof res.payload?.additionalContext).toBe("string");
    expect(typeof res.payload?.display).toBe("string");
  });
});

function rootSessions(repo: string): string {
  return path.join(repo, ".trellis", ".runtime", "sessions");
}
