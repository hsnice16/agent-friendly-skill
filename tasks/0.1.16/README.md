# 0.1.16 — one command, no install

**Status**: shipped (2026-12-23)

`npx agent-friendly-code` runs the skill's own bundle, with a readable report and `--min-score` for CI. The full list is in [CHANGELOG.md](../../CHANGELOG.md#0116---2026-12-23).

## Impact on existing installs

Piped or captured output is still JSON, so installed hooks and scripts keep working. No scores change.
