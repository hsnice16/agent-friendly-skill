#!/usr/bin/env node
import { existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { argv, env, exit, stderr, stdout } from "node:process";

import { parseArgs, parseMinScore } from "./args";
import { bestModel, formatSummary } from "./format";
import { formatReport } from "./report";
import { scoreRepo, topImprovements } from "./scoring/scorer";
import { plain, safeJson } from "./terminal";

const PROJECT_ROOT_MARKERS = [
  ".git",
  "go.mod",
  "Gemfile",
  "AGENTS.md",
  "CLAUDE.md",
  "README.md",
  "readme.md",
  "Cargo.toml",
  "package.json",
  "pyproject.toml",
];

function buildWarnings(target: string): string[] {
  const hasMarker = PROJECT_ROOT_MARKERS.some((m) => existsSync(join(target, m)));

  if (hasMarker) {
    return [];
  }

  return [
    `${target} doesn't look like a project root (no package.json, README.md, AGENTS.md, .git, or other project marker found at this path). The score will be low. Run from your project root, or pass the project root path explicitly.`,
  ];
}

const KNOWN_FLAGS = new Set(["--summary", "--json", "--report", "--help", "-h"]);

// Not 1: Node exits 1 on a crash, and CI should be able to tell the two apart.
const EXIT_BELOW_MIN = 3;
const EXIT_USAGE = 2;

const USAGE = [
  "Usage: npx agent-friendly-code [path] [options]",
  "       node <skill-dir>/dist/index.js [path] [options]",
  "",
  "Scores the repo at <path> (default: cwd) for nine AI coding agents.",
  "Reads files only: no network, no writes.",
  "",
  "  --report         readable report (the default in a terminal)",
  "  --json           JSON output (the default when piped or run by a script)",
  "  --summary        one-line summary (for SessionStart hooks)",
  "  --min-score <n>  exit 3 when the overall score is below <n> (0-100)",
  "  -h, --help       print this help",
  "",
  "Exit codes: 0 scored, 2 bad arguments, 3 below --min-score.",
  "",
].join("\n");

function fail(message: string): never {
  stderr.write(`agent-friendly: ${plain(message)}\n\n${USAGE}`);
  exit(EXIT_USAGE);
}

function main(): void {
  const { flags, positional, minScore: rawMinScore } = parseArgs(argv.slice(2));

  if (flags.has("--help") || flags.has("-h")) {
    stdout.write(USAGE);
    exit(0);
  }

  // A mistyped `--summary` would otherwise print JSON into a hook that expects one line.
  const unknown = [...flags].filter((f) => !KNOWN_FLAGS.has(f));
  if (unknown.length > 0) {
    fail(`unknown option ${unknown.join(", ")}`);
  }

  if (positional.length > 1) {
    fail(`expected one path, got ${positional.length}`);
  }

  const minScore = rawMinScore === undefined ? undefined : parseMinScore(rawMinScore);
  if (rawMinScore !== undefined && minScore === undefined) {
    fail(`--min-score needs a number from 0 to 100, got "${rawMinScore}"`);
  }

  const target = resolve(positional[0] ?? process.cwd());

  if (!existsSync(target) || !statSync(target).isDirectory()) {
    stderr.write(`agent-friendly: not a directory: ${plain(target)}\n`);
    exit(EXIT_USAGE);
  }

  const score = scoreRepo(target);
  const warnings = buildWarnings(target);
  const topModel = bestModel(score.modelScores);
  const improvements = topModel ? topImprovements(topModel.modelId, score.signals) : [];

  const summary = flags.has("--summary");
  const report = !summary && !flags.has("--json") && (flags.has("--report") || stdout.isTTY);

  if (summary || report) {
    for (const w of warnings) {
      stderr.write(`agent-friendly: ${plain(w)}\n`);
    }
  }

  if (summary) {
    stdout.write(formatSummary(score));
  } else if (report) {
    const color = Boolean(stdout.isTTY) && !env.NO_COLOR && env.TERM !== "dumb";
    stdout.write(formatReport(score, improvements, { target, color }));
  } else {
    stdout.write(`${safeJson({ ...score, topImprovements: improvements, warnings })}\n`);
  }

  if (minScore !== undefined && score.overall < minScore) {
    stderr.write(`agent-friendly: overall score ${score.overall} is below --min-score ${minScore}\n`);
    // Not exit(): it can cut off stdout still being written to a pipe.
    process.exitCode = EXIT_BELOW_MIN;
  }
}

main();
