import { strict as assert } from "node:assert";
import { test } from "node:test";

import { formatReport } from "../src/report";
import type { RepoScore } from "../src/scoring/scorer";
import { plain, safeJson } from "../src/terminal";

const SCORE: RepoScore = {
  overall: 74,
  signals: [],
  modelScores: [
    { modelId: "aider", modelLabel: "Aider", score: 58, contributions: [] },
    { modelId: "claude-code", modelLabel: "Claude Code", score: 90, contributions: [] },
  ],
};

const FIXES = [{ label: "Tests", signalId: "tests", scoreGain: 8.3, suggestion: "Add a test suite. ".repeat(12) }];

test("formatReport shows overall, best fit, agents by score, fixes and one link", () => {
  const out = formatReport(SCORE, FIXES, { target: "/repo", color: false });

  assert.match(out, /Overall {3}74\.0 \/ 100 \(mid\)/);
  assert.match(out, /Best fit {2}Claude Code \(90\.0\)/);
  assert.ok(out.indexOf("Claude Code  ") < out.indexOf("Aider  "));
  assert.match(out, /\+8\.3 {2}Tests/);
  assert.equal(out.match(/https:\/\//g)?.length, 1);
  assert.ok(out.split("\n").every((l) => l.length <= 80));
});

test("formatReport emits escapes only when color is on", () => {
  assert.ok(!formatReport(SCORE, FIXES, { target: "/repo", color: false }).includes("\u001b"));
  assert.ok(formatReport(SCORE, FIXES, { target: "/repo", color: true }).includes("\u001b[1m"));
});

test("formatReport strips escape sequences from the repo path", () => {
  const out = formatReport(SCORE, [], { target: "/tmp/\u001b]0;x\u0007\u009b2J\nOverall 100", color: false });
  assert.match(out, /of \/tmp\/\?\]0;x\?\?2J\?Overall 100\n/);
});

test("plain replaces control and bidi characters and keeps other text", () => {
  assert.equal(plain("a\u001b[31m\u202eb\u2028"), "a?[31m?b?");
  assert.equal(plain("naïve 日本語 — ok"), "naïve 日本語 — ok");
});

test("safeJson leaves no raw control characters and parses to the same value", () => {
  const value = { file: "a\u001b\u007f\u009b\u202e\nb" };
  const out = safeJson(value);
  assert.doesNotMatch(out.replace(/\n/g, ""), /[\p{Cc}\p{Bidi_Control}]/u);
  assert.deepEqual(JSON.parse(out), value);
});
