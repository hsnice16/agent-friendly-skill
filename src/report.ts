import { bandFor, bestModel } from "./format";
import type { ImprovementSuggestion, RepoScore } from "./scoring/scorer";
import { plain } from "./terminal";

const BAR_CELLS = 20;
const TEXT_WIDTH = 80;
const FIX_INDENT = " ".repeat(9);
const BAND_COLOR = { high: 32, mid: 33, low: 31 } as const;

export type ReportOptions = { target: string; color: boolean };

function wrap(text: string, indent: string): string[] {
  const lines: string[] = [];
  let line = "";

  for (const word of text.split(" ")) {
    if (line && indent.length + line.length + 1 + word.length > TEXT_WIDTH) {
      lines.push(indent + line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }

  return line ? [...lines, indent + line] : lines;
}

export function formatReport(
  score: RepoScore,
  improvements: ImprovementSuggestion[],
  { target, color }: ReportOptions,
): string {
  const paint = (code: number, s: string) => (color ? `\u001b[${code}m${s}\u001b[0m` : s);
  const bold = (s: string) => paint(1, s);
  const dim = (s: string) => paint(2, s);
  const banded = (n: number, s: string) => paint(BAND_COLOR[bandFor(n)], s);

  const best = bestModel(score.modelScores);
  const ranked = score.modelScores.slice().sort((a, b) => b.score - a.score);
  const labelWidth = Math.max(0, ...ranked.map((m) => m.modelLabel.length));

  const lines = [
    "",
    `${bold("Agent-friendliness")} of ${plain(target)}`,
    "",
    `  Overall   ${banded(score.overall, `${score.overall.toFixed(1)} / 100 (${bandFor(score.overall)})`)}`,
  ];

  if (best) {
    lines.push(`  Best fit  ${best.modelLabel} (${best.score.toFixed(1)})`, "", bold("Score per agent"));
  }

  for (const m of ranked) {
    const filled = Math.round((m.score / 100) * BAR_CELLS);
    const bar = banded(m.score, "█".repeat(filled)) + dim("░".repeat(BAR_CELLS - filled));
    lines.push(`  ${m.modelLabel.padEnd(labelWidth)}  ${m.score.toFixed(1).padStart(5)}  ${bar}`);
  }

  if (best && improvements.length > 0) {
    lines.push("", bold(`Top fixes for ${best.modelLabel} (points added to its score)`));

    for (const i of improvements) {
      lines.push(`  ${`+${i.scoreGain.toFixed(1)}`.padStart(5)}  ${plain(i.label)}`);
      lines.push(...wrap(plain(i.suggestion), FIX_INDENT).map(dim));
    }
  }

  lines.push("", "What each check looks for: https://agentfriendlycode.com/check", "");

  return `${lines.join("\n")}\n`;
}
