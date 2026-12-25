# 0.1.17 — more files recognised, current model names

**Status**: shipped (2026-12-25)

Git hook scripts, monorepo packages and more file names now pass their checks, and the suggested models are current families. The full list is in [CHANGELOG.md](../../CHANGELOG.md#0117---2026-12-25).

## Impact on existing installs

The output format is unchanged. Some scores rise because files the scorer missed are now found, and an empty `AGENTS.md` now lowers Pi's score even beside a full CLAUDE.md, so a `--min-score` gate set close to the line may need a look.
