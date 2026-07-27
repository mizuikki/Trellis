import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  collectPlatformTemplates,
  PLATFORM_IDS,
} from "../../src/configurators/index.js";
import type { AITool } from "../../src/types/ai-tools.js";
import {
  scriptsInit,
  commonInit,
  commonPaths,
  commonDeveloper,
  commonGitContext,
  commonTaskQueue,
  commonTaskUtils,
  commonTaskArtifacts,
  commonActiveTask,
  commonCliAdapter,
  getDeveloperScript,
  initDeveloperScript,
  taskScript,
  getContextScript,
  addSessionScript,
  workflowMdTemplate,
  gitignoreTemplate,
  getAllScripts,
  getAllAgents,
  implementAgentTemplate,
  checkAgentTemplate,
} from "../../src/templates/trellis/index.js";

// =============================================================================
// Template Constants — module-level string exports
// =============================================================================

describe("trellis template constants", () => {
  const allTemplates = {
    scriptsInit,
    commonInit,
    commonPaths,
    commonDeveloper,
    commonGitContext,
    commonTaskQueue,
    commonTaskUtils,
    commonTaskArtifacts,
    commonActiveTask,
    commonCliAdapter,
    getDeveloperScript,
    initDeveloperScript,
    taskScript,
    getContextScript,
    addSessionScript,
    workflowMdTemplate,
    gitignoreTemplate,
  };

  function workflowStateBreadcrumb(
    status: string,
    content = workflowMdTemplate,
  ): string {
    const match = new RegExp(
      `\\[workflow-state:${status}\\]([\\s\\S]*?)\\[/workflow-state:${status}\\]`,
    ).exec(content);
    if (!match) {
      throw new Error(`${status} breadcrumb block must exist in workflow.md`);
    }
    return match[1];
  }

  function stepSection(step: string): string {
    const pattern = new RegExp(
      `#### ${step.replace(".", "\\.")}[^\\n]*\\n([\\s\\S]*?)(?=\\n#### |\\n### |$)`,
    );
    const match = pattern.exec(workflowMdTemplate);
    if (!match) {
      throw new Error(`workflow.md step ${step} must exist`);
    }
    return match[1];
  }

  function workflowPhaseSection(content: string, step: string): string {
    const pattern = new RegExp(
      `#### ${step.replace(".", "\\.")}[^\\n]*\\n([\\s\\S]*?)(?=\\n#### |\\n## |$)`,
    );
    const match = pattern.exec(content);
    if (!match) {
      throw new Error(`workflow.md step ${step} must exist`);
    }
    return match[1];
  }

  function platformBlock(section: string, openingMarker: string): string {
    const normalizedSection = section.replace(/\r\n/g, "\n");
    const escaped = openingMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const closingMarker = openingMarker.replace("[", "[/");
    const escapedClosing = closingMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`${escaped}\\n([\\s\\S]*?)\\n${escapedClosing}`);
    const match = pattern.exec(normalizedSection);
    if (!match) {
      throw new Error(`workflow.md block ${openingMarker} must exist`);
    }
    return match[0];
  }

  it("all templates are non-empty strings", () => {
    for (const [name, content] of Object.entries(allTemplates)) {
      expect(content.length, `${name} should be non-empty`).toBeGreaterThan(0);
    }
  });

  it("keeps canonical artifact bodies in the scaffold module and Semantic IDs aligned", () => {
    const repoRoot = fs.existsSync(path.join(process.cwd(), "marketplace"))
      ? process.cwd()
      : path.resolve(process.cwd(), "../..");
    const sourceConsumers = [
      "packages/cli/src/templates/common/skills/brainstorm.md",
      "packages/cli/src/templates/codex/skills/brainstorm/SKILL.md",
      "packages/cli/src/templates/copilot/prompts/brainstorm.prompt.md",
    ];
    const trackedConsumers = [
      ".agents/skills/trellis-brainstorm/SKILL.md",
      ".claude/skills/trellis-brainstorm/SKILL.md",
      ".cursor/skills/trellis-brainstorm/SKILL.md",
      ".omp/skills/trellis-brainstorm/SKILL.md",
      ".opencode/skills/trellis-brainstorm/SKILL.md",
    ];
    const semanticIds = [
      "D-BOUND", "D-MECH", "D-RISK", "I-STEPS", "I-VAL", "I-ROLL", "I-EXIT",
    ];

    for (const relativePath of [...sourceConsumers, ...trackedConsumers]) {
      const content = fs.readFileSync(path.join(repoRoot, relativePath), "utf-8");
      for (const id of semanticIds) expect(content).toContain(id);
      expect(content).toContain("scaffold-unfilled");
      expect(content).toContain("non-regular");
    }
    for (const relativePath of sourceConsumers) {
      const content = fs.readFileSync(path.join(repoRoot, relativePath), "utf-8");
      expect(content).not.toContain("# Design -");
      expect(content).not.toContain("# Implement -");
      expect(content).toContain("stable `I-NNN` ID");
      expect(content).toContain("item-level reproducible verification");
      expect(content).toContain("legacy plans remain valid");
    }
    expect(commonTaskArtifacts).toContain('SCAFFOLD_SENTINEL = "<!-- trellis:scaffold-unfilled -->"');
    expect(commonTaskArtifacts).toContain("def _default_design_content");
    expect(commonTaskArtifacts).toContain("def _default_implement_content");
  });

  it("keeps new scaffold and guidance text free of CJK ideographs without parsing user headings", () => {
    const repoRoot = fs.existsSync(path.join(process.cwd(), "marketplace"))
      ? process.cwd()
      : path.resolve(process.cwd(), "../..");
    const scopedTemplates = [
      "packages/cli/src/templates/trellis/scripts/common/task_artifacts.py",
      "packages/cli/src/templates/common/skills/brainstorm.md",
      "packages/cli/src/templates/codex/skills/brainstorm/SKILL.md",
      "packages/cli/src/templates/copilot/prompts/brainstorm.prompt.md",
      "packages/cli/src/templates/common/commands/continue.md",
    ];
    for (const relativePath of scopedTemplates) {
      const content = fs.readFileSync(path.join(repoRoot, relativePath), "utf-8");
      expect(content, relativePath).not.toMatch(/[\u3400-\u9fff]/);
    }
    const planningArtifacts = /### Planning Artifacts[\s\S]*?(?=\n### )/.exec(
      workflowMdTemplate,
    )?.[0];
    expect(planningArtifacts).toBeDefined();
    expect(planningArtifacts).not.toMatch(/[\u3400-\u9fff]/);
    expect(commonTaskArtifacts).not.toContain("required_headings");
    expect(commonTaskArtifacts).not.toContain("expected_h2");
  });

  it("Python scripts contain valid Python syntax indicators", () => {
    // scriptsInit (__init__.py) only has docstrings, so use scripts with actual code
    const pyScripts = [
      commonInit,
      commonPaths,
      commonActiveTask,
      getDeveloperScript,
      taskScript,
    ];
    for (const script of pyScripts) {
      expect(
        script.includes("import") ||
        script.includes("def ") ||
        script.includes("class ") ||
        script.includes("#"),
      ).toBe(true);
    }
  });

  it("scriptsInit is a Python docstring module", () => {
    expect(scriptsInit).toContain('"""');
  });

  it("workflowMdTemplate is markdown", () => {
    expect(workflowMdTemplate).toContain("#");
  });

  it("keeps the vendored marketplace workflow unchanged by the Kimi import", () => {
    const repoRoot = fs.existsSync(path.join(process.cwd(), "marketplace"))
      ? process.cwd()
      : path.resolve(process.cwd(), "../..");
    const marketplaceNative = fs.readFileSync(
      path.join(repoRoot, "marketplace/workflows/native/workflow.md"),
      "utf-8",
    );
    const expectedMarketplaceNative = workflowMdTemplate
      .replace(
        ", Grok, Kimi Code (sub-agent-dispatch platforms only; inline platforms skip)",
        ", Grok (sub-agent-dispatch platforms only; inline platforms skip)",
      )
      .replace(
        "class-2 Gemini/Qoder/Copilot/Reasonix/Trae/Grok/Kimi Code",
        "class-2 Gemini/Qoder/Copilot/Reasonix/Trae/Grok",
      )
      .replace(
        " On Kimi Code, dispatch `trellis-research`, `trellis-implement`, and `trellis-check` to the built-in `coder` sub-agent (research needs file-editing tools to persist findings; the built-in `explore` sub-agent is read-only); include the matching `.kimi-code/skills/trellis-<role>/SKILL.md` instructions in the prompt.",
        "",
      )
      .replace(
        " On Kimi Code, dispatch `trellis-research` to the built-in `explore` sub-agent, and dispatch `trellis-implement` / `trellis-check` to the built-in `coder` sub-agent; include the matching `.kimi-code/skills/trellis-<role>/SKILL.md` instructions in the prompt.",
        "",
      )
      .replace(
        "Tools: `trellis-implement` / `trellis-research` are Trellis sub-agent roles, not user-invocable workflow skills. On Kimi Code, the matching `.kimi-code/skills/trellis-<role>/SKILL.md` files contain role instructions for built-in sub-agents; they do not define custom sub-agent types. `trellis-update-spec` is a user-invocable skill. `trellis-check` exists as both a workflow skill and sub-agent role; prefer the agent form when verifying after code changes.",
        "Tools: `trellis-implement` / `trellis-research` are sub-agent types only (Task/Agent tool, NOT Skill; there is no skill by these names). `trellis-update-spec` is a skill. `trellis-check` exists as both; prefer the Agent form when verifying after code changes.",
      )
      // Marketplace stays on the pre-Snow vendored native surface for this fork.
      .replaceAll("hook-backed ZCode/Snow", "hook-backed ZCode")
      .replaceAll(", Snow, Reasonix", ", Reasonix")
      .replaceAll(", Snow, Oh My Pi", ", Oh My Pi")
      .replaceAll(", Kimi Code]", "]");
    expect(marketplaceNative).toBe(expectedMarketplaceNative);
  });

  it("marketplace TDD workflow planning breadcrumbs include behavior gates", () => {
    const repoRoot = fs.existsSync(path.join(process.cwd(), "marketplace"))
      ? process.cwd()
      : path.resolve(process.cwd(), "../..");
    const tddWorkflow = fs.readFileSync(
      path.join(repoRoot, "marketplace/workflows/tdd/workflow.md"),
      "utf-8",
    );
    const planning = /\[workflow-state:planning\]([\s\S]*?)\[\/workflow-state:planning\]/.exec(
      tddWorkflow,
    )?.[1];
    const planningInline = /\[workflow-state:planning-inline\]([\s\S]*?)\[\/workflow-state:planning-inline\]/.exec(
      tddWorkflow,
    )?.[1];

    for (const block of [planning, planningInline]) {
      expect(block).toContain("observable behavior slices");
      expect(block).toContain("public interface under test");
      expect(block).toContain("mock boundaries");
    }
  });

  it("all bundled workflows define verification-gated single-writer progress", () => {
    const repoRoot = fs.existsSync(path.join(process.cwd(), "marketplace"))
      ? process.cwd()
      : path.resolve(process.cwd(), "../..");
    const workflows = new Map<string, string>([
      ["default", workflowMdTemplate],
      [
        "native",
        fs.readFileSync(path.join(repoRoot, "marketplace/workflows/native/workflow.md"), "utf-8"),
      ],
      [
        "tdd",
        fs.readFileSync(path.join(repoRoot, "marketplace/workflows/tdd/workflow.md"), "utf-8"),
      ],
      [
        "channel",
        fs.readFileSync(
          path.join(repoRoot, "marketplace/workflows/channel-driven-subagent-dispatch/workflow.md"),
          "utf-8",
        ),
      ],
    ]);

    for (const [name, content] of workflows) {
      expect(content, name).toContain("durable progress record");
      expect(content, name).toContain("sole checkbox writer");
      expect(content, name).toContain("verification evidence");
      expect(content, name).toContain("unchecked");
      expect(content, name).toContain("reopen");

      const delegated = workflowStateBreadcrumb("in_progress", content);
      expect(delegated, `${name}:in_progress`).toContain(
        "never edit execution checkboxes",
      );
      expect(delegated, `${name}:in_progress`).toContain("verification evidence");
      expect(delegated, `${name}:in_progress`).toContain(
        "main session marks only verified items",
      );
      expect(delegated, `${name}:in_progress`).toContain("unchecked");
      expect(delegated, `${name}:in_progress`).toContain("reopen");

      const inline = workflowStateBreadcrumb("in_progress-inline", content);
      expect(inline, `${name}:in_progress-inline`).toContain(
        "update only that item's checkbox",
      );
      expect(inline, `${name}:in_progress-inline`).toMatch(/verif(?:y|ying|ication)/);
      expect(inline, `${name}:in_progress-inline`).toContain(
        "failed-verification items unchecked",
      );
      expect(inline, `${name}:in_progress-inline`).toContain("reopen");

      const implement = workflowPhaseSection(content, "2.1");
      expect(implement, `${name}:2.1`).toContain("exact legacy checklist line");
      expect(implement, `${name}:2.1`).toContain("outcome");
      expect(implement, `${name}:2.1`).toContain("verification evidence");

      const check = workflowPhaseSection(content, "2.2");
      expect(check, `${name}:2.2`).toContain("exact legacy checklist line");
      expect(check, `${name}:2.2`).toContain("outcome");
      expect(check, `${name}:2.2`).toContain("verification evidence");
    }
  });

  it("all check-skill source consumers audit and reconcile implementation progress", () => {
    const repoRoot = fs.existsSync(path.join(process.cwd(), "marketplace"))
      ? process.cwd()
      : path.resolve(process.cwd(), "../..");
    const sourceConsumers = [
      "packages/cli/src/templates/common/skills/check.md",
      "packages/cli/src/templates/codex/skills/check/SKILL.md",
      "packages/cli/src/templates/copilot/prompts/check.prompt.md",
    ];

    for (const relativePath of sourceConsumers) {
      const content = fs.readFileSync(path.join(repoRoot, relativePath), "utf-8");
      expect(content, relativePath).toContain(
        "checked item as a claim to audit, not proof of completion",
      );
      expect(content, relativePath).toContain(
        "Report every required item that remains unchecked",
      );
      expect(content, relativePath).toContain(
        "reopen invalidated items and mark newly verified items",
      );
      expect(content, relativePath).toContain("delegated reviewer reports each item ID");
      expect(content, relativePath).toContain("does not edit execution checkboxes");
      expect(content, relativePath).toContain("outcome");
      expect(content, relativePath).toContain("verification evidence");
    }
  });

  it("[codex-native-subagents] workflow.md preserves the dispatch prompt for Codex native fallback", () => {
    // The in_progress breadcrumb instructs the main agent to prefix
    // dispatch prompts with "Active task: <path>". Codex uses native
    // SubagentStart context injection, but retains this child-side fallback
    // whenever a project hook is unavailable or untrusted.
    const block = workflowStateBreadcrumb("in_progress");
    expect(block).toContain("Active task:");
    expect(workflowMdTemplate).toContain("native Codex `SubagentStart`");
    expect(workflowMdTemplate).toContain("child-side pull fallback");
  });

  it("[codex-native-subagents] Codex uses the native hook implement block, while class-2 platforms stay pull-based", () => {
    const implement = stepSection("2.1");
    const hookAutoBlock = platformBlock(
      implement,
      "[Claude Code, Cursor, OpenCode, codex-sub-agent, CodeBuddy, Droid, Pi, ZCode, Snow, Oh My Pi]",
    );
    const pullBasedMarker =
      "[Gemini, Qoder, Copilot, Reasonix, Trae, Grok, Kimi Code]";
    const pullBasedBlock = platformBlock(implement, pullBasedMarker);

    const workflowLabelByPlatform: Partial<Record<AITool, string>> = {
      gemini: "Gemini",
      qoder: "Qoder",
      copilot: "Copilot",
      trae: "Trae",
      grok: "Grok",
      kimi: "Kimi Code",
    };
    // Pi templates keep a pull-based fallback, but workflow 2.1 routes Pi
    // through the extension-backed context path.
    const extensionBackedPreludeFallbackPlatforms = new Set<AITool>(["pi"]);
    // Codex retains a child-side prelude as a compatibility fallback, but
    // its primary workflow route is the native SubagentStart hook block.
    const nativePushPreludeFallbackPlatforms = new Set<AITool>(["codex"]);
    const generatedPullBasedLabels = PLATFORM_IDS.flatMap((id) => {
      if (
        extensionBackedPreludeFallbackPlatforms.has(id) ||
        nativePushPreludeFallbackPlatforms.has(id)
      ) {
        return [];
      }
      const templates = collectPlatformTemplates(id);
      const hasPullBasedPrelude =
        templates !== undefined &&
        [...templates.entries()].some(
          ([filePath, content]) =>
            /trellis-(implement|check)/.test(filePath) &&
            content.includes("Required: Load Trellis Context First"),
        );
      if (!hasPullBasedPrelude) {
        return [];
      }
      const label = workflowLabelByPlatform[id];
      expect(
        label,
        `${id} generates pull-based agent definitions but has no workflow marker mapping`,
      ).toBeDefined();
      return [label as string];
    });

    const pullBasedLabels = [...generatedPullBasedLabels, "Reasonix"];
    for (const label of pullBasedLabels) {
      expect(pullBasedBlock, `${label} must use pull-based 2.1 guidance`).toContain(
        label,
      );
      expect(
        hookAutoBlock,
        `${label} must not use hook/plugin auto-handles 2.1 guidance`,
      ).not.toContain(label);
    }
    expect(pullBasedBlock).toContain(
      "The pull-based sub-agent definition auto-handles the context load requirement",
    );
    expect(hookAutoBlock).toContain("codex-sub-agent");
    expect(hookAutoBlock).toContain("SubagentStart");
  });

  it("[codex-native-subagents] template mode helpers default to auto and fail invalid values closed to inline", () => {
    const scripts = getAllScripts();
    const config = scripts.get("common/config.py") ?? "";
    const workflowPhase = scripts.get("common/workflow_phase.py") ?? "";
    const taskStore = scripts.get("common/task_store.py") ?? "";

    expect(config).toContain('DEFAULT_CODEX_DISPATCH_MODE = "auto"');
    expect(config).toContain('if mode == "sub-agent":');
    expect(config).toContain('return "auto"');
    expect(config).toContain("using inline");
    expect(workflowPhase).toContain('mode = "auto"');
    expect(workflowPhase).toContain('return "codex-sub-agent" if mode == "auto" else "codex-inline"');
    expect(taskStore).toContain('get_codex_dispatch_mode(repo_root) == "auto"');
  });

  it("[issue-237] workflow.md in_progress breadcrumb self-exempts implement/check sub-agents", () => {
    // The in_progress breadcrumb may be injected into sub-agent turns on some
    // hosts, so its main-session dispatch guidance must not recursively apply
    // to a sub-agent that is already doing the requested work.
    const block = workflowStateBreadcrumb("in_progress");
    expect(block).toContain("Main-session default");
    expect(block).toContain("Sub-agent self-exemption");
    expect(block).toContain("already running as `trellis-implement`");
    expect(block).toContain("do NOT spawn another `trellis-implement`");
    expect(block).toContain("already running as `trellis-check`");
    expect(block).toContain("do NOT spawn another `trellis-check`");
    expect(block).toContain("main session only");
  });

  it("[issue-237] workflow.md Phase 2 dispatch steps require prompt recursion guards", () => {
    expect(workflowMdTemplate).toContain("**Dispatch prompt guard**");
    expect(workflowMdTemplate).toContain(
      "already the `trellis-implement` sub-agent",
    );
    expect(workflowMdTemplate).toContain(
      "not spawn another `trellis-implement` / `trellis-check`",
    );
    expect(workflowMdTemplate).toContain(
      "already the `trellis-check` sub-agent",
    );
    expect(workflowMdTemplate).toContain(
      "not spawn another `trellis-check` / `trellis-implement`",
    );
  });

  it("workflow.md documents parent child task tree responsibilities", () => {
    expect(workflowMdTemplate).toContain("### Parent / Child Task Trees");
    expect(workflowMdTemplate).toContain(
      "several independently verifiable deliverables",
    );
    expect(workflowMdTemplate).toContain(
      "Parent/child structure is not a dependency system",
    );
    expect(workflowMdTemplate).toContain("--parent <parent-dir>");
    expect(workflowMdTemplate).toContain("task.py add-subtask <parent> <child>");
    expect(workflowMdTemplate).toContain(
      "start the child that owns the next independently verifiable deliverable",
    );
  });

  it("workflow.md step 1.1 includes parent child split guidance", () => {
    const step = stepSection("1.1");
    expect(step).toContain("When considering a parent/child split");
    expect(step).toContain("Parent tasks own source requirements");
    expect(step).toContain("Child tasks own actual deliverables");
    expect(step).toContain(
      "Parent/child structure is not a dependency system",
    );
    expect(step).toContain("Do not start the parent unless");
  });

  it("workflow.md planning breadcrumbs mention parent child split guidance", () => {
    const planning = workflowStateBreadcrumb("planning");
    const planningInline = workflowStateBreadcrumb("planning-inline");
    for (const block of [planning, planningInline]) {
      expect(block).toContain("Multi-deliverable scope");
      expect(block).toContain("parent task plus independently verifiable child tasks");
      expect(block).toContain("not implied by tree position");
    }
  });

  it("gitignoreTemplate contains ignore patterns", () => {
    expect(gitignoreTemplate).toContain(".developer");
    expect(gitignoreTemplate).toContain("__pycache__");
  });
});

// =============================================================================
// getAllScripts — pure function assembling pre-loaded strings
// =============================================================================

describe("getAllScripts", () => {
  it("returns a Map", () => {
    const scripts = getAllScripts();
    expect(scripts).toBeInstanceOf(Map);
  });

  it("contains expected script entries", () => {
    const scripts = getAllScripts();
    expect(scripts.has("__init__.py")).toBe(true);
    expect(scripts.has("common/__init__.py")).toBe(true);
    expect(scripts.has("common/paths.py")).toBe(true);
    expect(scripts.has("common/active_task.py")).toBe(true);
    expect(scripts.has("common/task_artifacts.py")).toBe(true);
    expect(scripts.has("task.py")).toBe(true);
    expect(scripts.has("get_developer.py")).toBe(true);
  });

  it("has at least one entry", () => {
    const scripts = getAllScripts();
    expect(scripts.size).toBeGreaterThan(0);
  });

  it("all values are non-empty strings", () => {
    const scripts = getAllScripts();
    for (const [key, value] of scripts) {
      expect(value.length, `${key} should be non-empty`).toBeGreaterThan(0);
    }
  });

  it("values match the exported constants", () => {
    const scripts = getAllScripts();
    expect(scripts.get("__init__.py")).toBe(scriptsInit);
    expect(scripts.get("common/__init__.py")).toBe(commonInit);
    expect(scripts.get("common/task_artifacts.py")).toBe(commonTaskArtifacts);
    expect(scripts.get("task.py")).toBe(taskScript);
  });

  it("does not contain multi_agent entries", () => {
    const scripts = getAllScripts();
    for (const [key] of scripts) {
      expect(key, `${key} should not be a multi_agent script`).not.toContain("multi_agent");
    }
  });
});

// =============================================================================
// getAllAgents — channel runtime agent definitions dispatched at init/update.
// agent-loader.ts loads `.trellis/agents/<name>.md` and requires `---` YAML
// frontmatter at the top with a flat `name: <name>` field. These tests pin the
// contract so a future template edit can't silently break channel spawn.
// =============================================================================

describe("getAllAgents", () => {
  it("ships implement and check agents", () => {
    const agents = getAllAgents();
    expect(agents.has("implement.md")).toBe(true);
    expect(agents.has("check.md")).toBe(true);
  });

  it("values match exported constants", () => {
    const agents = getAllAgents();
    expect(agents.get("implement.md")).toBe(implementAgentTemplate);
    expect(agents.get("check.md")).toBe(checkAgentTemplate);
  });

  it("channel implement/check agents preserve single-writer progress semantics", () => {
    expect(implementAgentTemplate).toContain("only checklist writer");
    expect(implementAgentTemplate).toContain("Do not edit execution checkboxes");
    expect(implementAgentTemplate).toContain("verification evidence");
    expect(implementAgentTemplate).toContain("remain unchecked");

    expect(checkAgentTemplate).toContain("checkbox alone is not proof");
    expect(checkAgentTemplate).toContain("required items that remain unchecked");
    expect(checkAgentTemplate).toContain("outcome");
    expect(checkAgentTemplate).toContain("verification evidence");
    expect(checkAgentTemplate).toContain("Do not edit execution checkboxes");
  });

  it("each agent body starts with `---` frontmatter and a matching name field", () => {
    const agents = getAllAgents();
    for (const [file, content] of agents) {
      expect(content.startsWith("---\n"), `${file} must start with --- frontmatter`).toBe(true);
      // Frontmatter must close on a `---\n` line.
      const frontmatterClose = content.indexOf("\n---\n", 4);
      expect(frontmatterClose, `${file} must have a closing --- frontmatter line`).toBeGreaterThan(0);
      const frontmatter = content.slice(4, frontmatterClose);
      // The agent's `name:` field must match the file basename so
      // `trellis channel spawn --agent <name>` resolves correctly.
      const expectedName = file.replace(/\.md$/, "");
      const nameLine = frontmatter
        .split("\n")
        .find((line) => /^name\s*:/.test(line));
      expect(nameLine, `${file} must declare a name field`).toBeTruthy();
      expect(
        nameLine?.split(":")[1]?.trim(),
        `${file} name field should equal "${expectedName}"`,
      ).toBe(expectedName);
    }
  });
});
