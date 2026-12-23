import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";

const cli = (...args: string[]) =>
  spawnSync(process.execPath, ["--import", "tsx", "src/index.ts", ...args], { encoding: "utf8" });

describe("cli", () => {
  test("rejects an unknown option instead of printing JSON", () => {
    const r = cli(".", "--sumary");
    assert.equal(r.status, 2);
    assert.equal(r.stdout, "");
    assert.match(r.stderr, /unknown option --sumary/);
  });

  test("rejects a path that is not a directory", () => {
    const r = cli("package.json");
    assert.equal(r.status, 2);
    assert.match(r.stderr, /not a directory/);
  });

  test("--summary prints one line", () => {
    const r = cli(".", "--summary");
    assert.equal(r.status, 0);
    assert.match(r.stdout, /^agent-friendly: [\d.]+ \((high|mid|low)\) · best: .+\n$/);
  });

  test("-h prints usage to stdout and exits 0", () => {
    const r = cli("-h");
    assert.equal(r.status, 0);
    assert.match(r.stdout, /^Usage: /);
  });

  test("rejects more than one path instead of scoring the first", () => {
    const r = cli(".", "src");
    assert.equal(r.status, 2);
    assert.equal(r.stdout, "");
    assert.match(r.stderr, /expected one path, got 2/);
  });

  test("prints JSON by default, with improvements and warnings", () => {
    const r = cli(".");
    assert.equal(r.status, 0);
    const out = JSON.parse(r.stdout);
    assert.equal(typeof out.overall, "number");
    assert.ok(Array.isArray(out.topImprovements));
    assert.deepEqual(out.warnings, []);
  });

  test("scores each agent on its own instruction files", () => {
    const dir = mkdtempSync(join(tmpdir(), "agent-friendly-skill-"));
    try {
      writeFileSync(join(dir, "AGENTS.md"), `# Rules\n${"Run npm test before committing. ".repeat(40)}`);
      writeFileSync(join(dir, "CLAUDE.md"), "See AGENTS.md\n");
      const out = JSON.parse(cli(dir).stdout);

      const shared = out.signals.find((s: { id: string }) => s.id === "agents_md");
      assert.equal(shared.pass, 1);
      assert.equal(shared.byModel["claude-code"], 0.5);

      const claude = out.modelScores.find((m: { modelId: string }) => m.modelId === "claude-code");
      const own = claude.contributions.find((c: { signalId: string }) => c.signalId === "agents_md");
      assert.equal(own.pass, 0.5);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("--report prints the readable report, without color when piped", () => {
    const r = cli(".", "--report");
    assert.equal(r.status, 0);
    assert.match(r.stdout, /Overall {3}[\d.]+ \/ 100/);
    assert.ok(!r.stdout.includes("\u001b"));
  });

  test("--min-score exits 3 below the threshold and still prints the result", () => {
    const below = cli(".", "--min-score", "100");
    assert.equal(below.status, 3);
    assert.equal(typeof JSON.parse(below.stdout).overall, "number");
    assert.match(below.stderr, /is below --min-score 100/);

    const met = cli(".", "--summary", "--min-score=0");
    assert.equal(met.status, 0);
    assert.equal(met.stderr, "");
  });

  test("a bad --min-score is a usage error, not a gate that passes", () => {
    for (const args of [["--min-score="], ["--min-score"], ["--min-score", "high"]]) {
      const r = cli(".", ...args);
      assert.equal(r.status, 2);
      assert.equal(r.stdout, "");
      assert.match(r.stderr, /--min-score needs a number/);
    }
  });

  test("a file name cannot send escape sequences to the terminal", () => {
    const dir = mkdtempSync(join(tmpdir(), "agent-friendly-skill-"));
    try {
      const name = "x\u009b2J\u001b[2J.test.ts";
      writeFileSync(join(dir, name), "");
      for (const flag of ["--json", "--report", "--summary"]) {
        const r = cli(dir, flag);
        assert.equal(r.status, 0);
        assert.doesNotMatch((r.stdout + r.stderr).replace(/\n/g, ""), /\p{Cc}/u);
      }
      assert.ok(JSON.stringify(JSON.parse(cli(dir).stdout).signals).includes("\u009b2J"));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("warns when the path has no project marker", () => {
    const dir = mkdtempSync(join(tmpdir(), "agent-friendly-skill-"));
    try {
      const json = cli(dir);
      assert.equal(json.status, 0);
      assert.match(JSON.parse(json.stdout).warnings[0], /doesn't look like a project root/);

      const summary = cli(dir, "--summary");
      assert.equal(summary.status, 0);
      assert.match(summary.stderr, /doesn't look like a project root/);
      assert.match(summary.stdout, /^agent-friendly: /);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
