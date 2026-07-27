/**
 * Integration tests for `task.py list` tree rendering (#402).
 *
 * The python script lives under
 * `src/templates/trellis/scripts/task.py` (+ `common/task_store.py` for
 * `set-meta`); this test stamps the real templates into a fresh git repo
 * and exercises the actual `python3 task.py list` / `list --json` paths.
 */

import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEMPLATE_SCRIPTS = path.resolve(
  __dirname,
  "../../src/templates/trellis/scripts",
);

function hasPython(): boolean {
  try {
    execFileSync("python3", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function setupRepo(tmp: string): void {
  fs.mkdirSync(tmp, { recursive: true });
  const scriptsDest = path.join(tmp, ".trellis", "scripts");
  fs.mkdirSync(scriptsDest, { recursive: true });
  fs.cpSync(TEMPLATE_SCRIPTS, scriptsDest, { recursive: true });
}

function makeTask(
  repo: string,
  name: string,
  overrides: Record<string, unknown> = {},
): void {
  const dir = path.join(repo, ".trellis", "tasks", name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "prd.md"), `${name} prd\n`);
  const taskJson: Record<string, unknown> = {
    id: name,
    name,
    title: name,
    status: "planning",
    priority: "P2",
    createdAt: "2026-07-22",
    assignee: "tester",
    creator: "tester",
    subtasks: [],
    children: [],
    parent: null,
    relatedFiles: [],
    meta: {},
    ...overrides,
  };
  fs.writeFileSync(
    path.join(dir, "task.json"),
    JSON.stringify(taskJson) + "\n",
  );
}

function runTask(repo: string, ...args: string[]) {
  return spawnSync("python3", [".trellis/scripts/task.py", ...args], {
    cwd: repo,
    encoding: "utf-8",
  });
}

describe.skipIf(!hasPython())("task.py list tree view (#402)", () => {
  let tmp: string;

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "trellis-task-list-test-"));
    setupRepo(tmp);
  });

  afterEach(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it("indents children under their parent", () => {
    makeTask(tmp, "07-01-parent-task", {
      status: "in_progress",
      children: ["07-02-child-a", "07-03-child-b"],
    });
    makeTask(tmp, "07-02-child-a", {
      status: "planning",
      parent: "07-01-parent-task",
    });
    makeTask(tmp, "07-03-child-b", {
      status: "completed",
      parent: "07-01-parent-task",
    });

    const r = runTask(tmp, "list");
    expect(r.status).toBe(0);
    const lines = r.stdout.split("\n").map((l) => l.trimEnd());
    const parentIdx = lines.findIndex((l) => l.includes("07-01-parent-task/"));
    const childAIdx = lines.findIndex((l) => l.includes("07-02-child-a/"));
    const childBIdx = lines.findIndex((l) => l.includes("07-03-child-b/"));
    expect(parentIdx).toBeGreaterThanOrEqual(0);
    expect(childAIdx).toBeGreaterThan(parentIdx);
    expect(childBIdx).toBeGreaterThan(parentIdx);
    // Children are indented further than the parent.
    const parentIndent = lines[parentIdx].match(/^\s*/)?.[0].length ?? 0;
    const childIndent = lines[childAIdx].match(/^\s*/)?.[0].length ?? 0;
    expect(childIndent).toBeGreaterThan(parentIndent);
  });

  it("renders a flat task with no parent/children unchanged", () => {
    makeTask(tmp, "07-05-flat-task", { status: "planning" });

    const r = runTask(tmp, "list");
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("07-05-flat-task/");
  });

  it("renders a dangling parent ref flat without erroring (orphan safety)", () => {
    makeTask(tmp, "07-06-orphan", {
      status: "planning",
      parent: "does-not-exist",
    });

    const r = runTask(tmp, "list");
    expect(r.status).toBe(0);
    expect(r.stderr).toBe("");
    expect(r.stdout).toContain("07-06-orphan/");
  });

  it("terminates cleanly on a cyclic children graph (cycle safety)", () => {
    makeTask(tmp, "07-07-cycle-a", {
      status: "planning",
      children: ["07-08-cycle-b"],
    });
    makeTask(tmp, "07-08-cycle-b", {
      status: "planning",
      parent: "07-07-cycle-a",
      children: ["07-07-cycle-a"],
    });

    const r = runTask(tmp, "list");
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("07-07-cycle-a/");
    expect(r.stdout).toContain("07-08-cycle-b/");
    // Each task appears once — no infinite recursion / duplicated dumps.
    const aCount = r.stdout.split("07-07-cycle-a/").length - 1;
    const bCount = r.stdout.split("07-08-cycle-b/").length - 1;
    expect(aCount).toBe(1);
    expect(bCount).toBe(1);
  });

  it("renders a pure self-parent cycle exactly once (exit 0)", () => {
    makeTask(tmp, "07-09-self", {
      status: "planning",
      parent: "07-09-self",
    });

    const r = runTask(tmp, "list");
    expect(r.status).toBe(0);
    expect(r.stderr).toBe("");
    expect(r.stdout).toContain("07-09-self/");
    expect(r.stdout.split("07-09-self/").length - 1).toBe(1);
  });

  it("renders a mutual parent cycle with each task once (exit 0)", () => {
    makeTask(tmp, "07-10-a", {
      status: "planning",
      parent: "07-10-b",
    });
    makeTask(tmp, "07-10-b", {
      status: "planning",
      parent: "07-10-a",
    });

    const r = runTask(tmp, "list");
    expect(r.status).toBe(0);
    expect(r.stderr).toBe("");
    expect(r.stdout).toContain("07-10-a/");
    expect(r.stdout).toContain("07-10-b/");
    expect(r.stdout.split("07-10-a/").length - 1).toBe(1);
    expect(r.stdout.split("07-10-b/").length - 1).toBe(1);
  });

  it("still lists a task that only points into a parent cycle", () => {
    makeTask(tmp, "07-10-a", {
      status: "planning",
      parent: "07-10-b",
    });
    makeTask(tmp, "07-10-b", {
      status: "planning",
      parent: "07-10-a",
    });
    makeTask(tmp, "07-12-tail", {
      status: "planning",
      parent: "07-10-a",
    });

    const r = runTask(tmp, "list");
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("07-12-tail/");
    expect(r.stdout.split("07-12-tail/").length - 1).toBe(1);
    // JSON path is unaffected: still emits every task with raw parent links.
    const json = runTask(tmp, "list", "--json");
    expect(json.status).toBe(0);
    const data = JSON.parse(json.stdout) as {
      tasks: { dir: string; parent: string | null }[];
    };
    expect(data.tasks).toHaveLength(3);
    const tail = data.tasks.find((t) => t.dir.endsWith("07-12-tail"));
    expect(tail?.parent).toBe("07-10-a");
  });

  it("--json includes parent and children fields", () => {
    makeTask(tmp, "07-01-parent-task", {
      status: "in_progress",
      children: ["07-02-child-a"],
    });
    makeTask(tmp, "07-02-child-a", {
      status: "planning",
      parent: "07-01-parent-task",
    });

    const r = runTask(tmp, "list", "--json");
    expect(r.status).toBe(0);
    const data = JSON.parse(r.stdout) as {
      tasks: { dir: string; parent: string | null; children: string[] }[];
    };
    const parent = data.tasks.find((t) => t.dir.endsWith("07-01-parent-task"));
    const child = data.tasks.find((t) => t.dir.endsWith("07-02-child-a"));
    expect(parent?.children).toEqual(["07-02-child-a"]);
    expect(child?.parent).toBe("07-01-parent-task");
  });
});
