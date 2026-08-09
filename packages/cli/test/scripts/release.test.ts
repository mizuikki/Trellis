import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const RELEASE_SCRIPT = fileURLToPath(
  new URL("../../scripts/release.js", import.meta.url),
);

describe.skipIf(process.platform === "win32")("release branch safety", () => {
  let tempDir: string;
  let binDir: string;
  let logPath: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "trellis-release-test-"));
    binDir = join(tempDir, "bin");
    logPath = join(tempDir, "commands.log");
    mkdirSync(binDir, { recursive: true });
    writeExecutable(
      "git",
      `#!/bin/sh
printf '%s\n' "$@" >> "$RELEASE_TEST_LOG"
if [ "$1" = "rev-parse" ]; then
  printf '%s\n' "$RELEASE_TEST_BRANCH"
fi
`,
    );
    writeExecutable("pnpm", "#!/bin/sh\nexit 0\n");
    writeExecutable(
      "node",
      `#!/bin/sh
if [ "$1" = "scripts/bump-versions.js" ]; then
  printf '%s\n' "1.0.4-beta.0"
fi
exit 0
`,
    );
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  function writeExecutable(name: string, content: string): void {
    const target = join(binDir, name);
    writeFileSync(target, content);
    chmodSync(target, 0o755);
  }

  function releaseEnv(branch: string): NodeJS.ProcessEnv {
    return {
      ...process.env,
      PATH: `${binDir}${delimiter}${process.env.PATH ?? ""}`,
      RELEASE_TEST_BRANCH: branch,
      RELEASE_TEST_LOG: logPath,
    };
  }

  it.each([
    ["patch", "feature/not-main", "patch releases come from main"],
    ["beta", "main", "beta releases do not come from main"],
    ["rc", "HEAD", "detached HEAD"],
  ])("rejects %s from %s before release commands", (type, branch, message) => {
    const result = spawnSync(process.execPath, [RELEASE_SCRIPT, type], {
      cwd: dirname(RELEASE_SCRIPT),
      env: releaseEnv(branch),
      encoding: "utf8",
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(message);
    expect(readFileSync(logPath, "utf8").trim().split("\n")).toEqual([
      "rev-parse",
      "--abbrev-ref",
      "HEAD",
    ]);
  });

  it("passes a shell-metacharacter prerelease branch as one literal Git argument", () => {
    const markerPath = join(tempDir, "shell-injection-marker");
    const branch = `review/$(echo>${markerPath})`;
    execFileSync("git", ["check-ref-format", "--branch", branch]);

    const result = spawnSync(process.execPath, [RELEASE_SCRIPT, "beta"], {
      cwd: dirname(RELEASE_SCRIPT),
      env: releaseEnv(branch),
      encoding: "utf8",
    });

    expect(result.status, result.stderr).toBe(0);
    expect(existsSync(markerPath)).toBe(false);
    const gitArgs = readFileSync(logPath, "utf8").trim().split("\n");
    expect(gitArgs).toContain(`HEAD:${branch}`);
    expect(gitArgs).toContain("refs/tags/v1.0.4-beta.0");
    expect(gitArgs).not.toContain("--tags");
  });
});
