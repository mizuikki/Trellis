#!/usr/bin/env node
/**
 * Release orchestrator for the CLI + core pair.
 *
 * This keeps package.json as a thin command table while the release sequence
 * stays in one place:
 *   tests -> pre-release commit -> synchronized bump
 *   -> version check -> version commit -> tag -> push
 */
import { execFileSync, execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_DIR = path.resolve(__dirname, "..");

const RELEASE_TYPES = new Set([
  "patch",
  "minor",
  "major",
  "beta",
  "rc",
  "promote",
]);

function fail(message) {
  console.error(`x ${message}`);
  process.exit(1);
}

function run(command, options = {}) {
  execSync(command, {
    cwd: options.cwd ?? CLI_DIR,
    env: process.env,
    stdio: options.capture ? ["pipe", "pipe", "pipe"] : "inherit",
    encoding: "utf-8",
  });
}

function runFile(command, args, options = {}) {
  execFileSync(command, args, {
    cwd: options.cwd ?? CLI_DIR,
    env: process.env,
    stdio: options.capture ? ["pipe", "pipe", "pipe"] : "inherit",
    encoding: "utf-8",
  });
}

function outputFile(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: options.cwd ?? CLI_DIR,
    env: process.env,
    stdio: ["pipe", "pipe", "pipe"],
    encoding: "utf-8",
  }).trim();
}

function hasGitDiff() {
  try {
    execSync("git diff-index --quiet HEAD", {
      cwd: CLI_DIR,
      stdio: ["pipe", "pipe", "pipe"],
    });
    return false;
  } catch {
    return true;
  }
}

const PRERELEASE_TYPES = new Set(["beta", "rc"]);

function currentBranch() {
  return outputFile("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
}

function assertBranchMatchesType(type, branch) {
  if (branch === "HEAD") {
    fail("detached HEAD: check out the release branch before releasing");
  }
  if (PRERELEASE_TYPES.has(type)) {
    if (branch === "main") {
      fail(`${type} releases do not come from main (on "${branch}")`);
    }
    return;
  }
  if (branch !== "main") {
    fail(
      `${type} releases come from main, not "${branch}". ` +
        "Merge this branch into main first, or use release:beta / release:rc.",
    );
  }
}

function assertPushLanded(branch, tag) {
  run("git fetch origin --quiet");
  try {
    runFile(
      "git",
      ["merge-base", "--is-ancestor", tag, `origin/${branch}`],
      { capture: true },
    );
  } catch {
    fail(
      `tag ${tag} is not reachable from origin/${branch} after push. ` +
        "The tag may already be published; inspect before re-running.",
    );
  }
}

function main() {
  const [type = "patch"] = process.argv.slice(2);
  if (!RELEASE_TYPES.has(type)) {
    fail(`usage: release.js <patch|minor|major|beta|rc|promote>`);
  }

  const branch = currentBranch();
  assertBranchMatchesType(type, branch);
  console.log(`releasing ${type} from branch "${branch}"`);

  run("pnpm --filter @mizuikki/trellis-core test");
  run("pnpm test");

  // Exclude .trellis/ from the pre-release sweep: dirty task/workspace files
  // (parallel in-progress work, runtime artifacts) must never be swept into
  // "chore: pre-release updates" (#303). Staging .trellis/ only ever goes
  // through safe_commit.py's precise allowlist, never a blanket `git add -A`.
  run("git add -A -- ':!.trellis'");
  if (hasGitDiff()) {
    run("git commit -m 'chore: pre-release updates'");
  }

  const version = outputFile("node", ["scripts/bump-versions.js", type]);
  run("node scripts/release-preflight.js check-versions");
  run("git add package.json ../core/package.json");
  runFile("git", ["commit", "-m", version]);
  runFile("git", ["tag", `v${version}`]);
  runFile("git", ["push", "origin", `HEAD:${branch}`, `refs/tags/v${version}`]);
  assertPushLanded(branch, `v${version}`);
}

main();
