import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const taskContextPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src/templates/trellis/scripts/common/task_context.py",
);

describe("task_context.py Python compatibility", () => {
  it("avoids nested multiline f-strings rejected by Python 3.9", () => {
    const source = fs.readFileSync(taskContextPath, "utf-8");
    expect(source.match(/f"[ ]{2}\{colored\(f'[^'\n]*'\s*\n\s*f?'/g) ?? []).toHaveLength(0);
  });
});
