export type ParsedArgs = { flags: Set<string>; positional: string[]; minScore?: string };

const MIN_SCORE = "--min-score";

// One dash, not two: `-h` must reach the help check, not be scored as a path.
export function parseArgs(args: string[]): ParsedArgs {
  const flags = new Set<string>();
  const positional: string[] = [];
  let minScore: string | undefined;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];

    if (a === MIN_SCORE) {
      minScore = args[++i] ?? "";
    } else if (a.startsWith(`${MIN_SCORE}=`)) {
      minScore = a.slice(MIN_SCORE.length + 1);
    } else if (a.startsWith("-")) {
      flags.add(a);
    } else {
      positional.push(a);
    }
  }

  return { flags, positional, minScore };
}

// Not `Number(raw)` alone: it reads an unset CI variable ("") as 0, a gate that always passes.
export function parseMinScore(raw: string): number | undefined {
  const n = /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : Number.NaN;
  return n <= 100 ? n : undefined;
}
