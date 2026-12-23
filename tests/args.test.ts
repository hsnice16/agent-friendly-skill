import { strict as assert } from "node:assert";
import { test } from "node:test";

import { parseArgs, parseMinScore } from "../src/args";

test("parseArgs treats short flags as flags, so -h reaches the help check", () => {
  const { flags, positional } = parseArgs(["-h"]);
  assert.ok(flags.has("-h"));
  assert.deepEqual(positional, []);
});

test("parseArgs separates long flags from the path", () => {
  const { flags, positional } = parseArgs(["./repo", "--summary", "--json"]);
  assert.deepEqual([...flags].sort(), ["--json", "--summary"]);
  assert.deepEqual(positional, ["./repo"]);
});

test("parseArgs takes --min-score's value without scoring it as a path", () => {
  for (const args of [
    ["--min-score", "70", "./repo"],
    ["./repo", "--min-score=70"],
  ]) {
    const { positional, minScore } = parseArgs(args);
    assert.equal(minScore, "70");
    assert.deepEqual(positional, ["./repo"]);
  }

  assert.equal(parseArgs(["--min-score"]).minScore, "");
  assert.equal(parseArgs(["."]).minScore, undefined);
});

test("parseMinScore accepts 0 to 100 and nothing else", () => {
  assert.equal(parseMinScore("0"), 0);
  assert.equal(parseMinScore("72.5"), 72.5);
  assert.equal(parseMinScore("100"), 100);

  for (const bad of ["", " ", "-1", "100.1", "abc", "70%", "1e1", "--json"]) {
    assert.equal(parseMinScore(bad), undefined, bad);
  }
});
