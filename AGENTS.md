# AGENTS.md

Instructions for AI coding agents working on `agent-friendly-skill`.

## What this project is

An agent skill (`npx skills add hsnice16/agent-friendly-skill#v0`) and npm command (`npx agent-friendly-code`), one bundle for both, that scores the user's current repo locally for the nine agents [Agent Friendly Code](https://agentfriendlycode.com) profiles, reports the best fit and recommends a model class. Any [`vercel-labs/skills`](https://github.com/vercel-labs/skills)-compatible agent can run it; agents without a profile get the same score-driven answer.

The scorer is vendored from [agent-friendly-code](https://github.com/hsnice16/agent-friendly-code), the source of truth, and bundled so the skill never needs the website. [agent-friendly-action](https://github.com/hsnice16/agent-friendly-action) vendors the same scorer for PR comments.

## Stack

- **Node ≥ 20.9.0** runtime — matches `engines.node`.
- **TypeScript** — strict mode.
- **`@vercel/ncc`** — bundles `src/index.ts` + scorer into `skills/agent-friendly/dist/`.
- **Biome** — formatter + linter (`biome.json`).
- **Lefthook** — pre-commit hooks (`lefthook.yml`).

## Layout

```text
skills/agent-friendly/  # the directory the vercel-labs/skills CLI installs
  SKILL.md              # frontmatter + body (instructions to the agent)
  dist/                 # ncc output, committed; ships whole (index.js requires sourcemap-register.js)
    package.json        # not ncc output; keeps the bundle CommonJS in `type: module` host repos
src/
  index.ts              # entry point — orchestration
  args.ts               # argv parsing
  format.ts             # one-line summary formatter for --summary
  report.ts             # readable report, the default in a terminal
  terminal.ts           # makes untrusted names safe to print
  scoring/              # vendored from upstream lib/scoring/ (do not reformat — sync rule below)
  constants/            # vendored from upstream lib/constants/scoring.ts
tests/
  args.test.ts
  bundle.test.ts
  cli.test.ts
  format.test.ts
  report.test.ts
.github/                # CI and npm publish workflows, Dependabot, SECURITY.md, issue/PR templates
biome.json              # formatter + linter config
lefthook.yml            # pre-commit hooks
package.json            # published to npm as agent-friendly-code; build / typecheck / test scripts
tasks/
  <version>/            # one folder per release (README, plus per-task files for multi-task releases)
CHANGELOG.md            # consumer-facing release log
LICENSE                 # MIT
```

## Build + dev loop

```bash
npm install
npm run prepare-hooks   # once — installs lefthook git hooks
npm run typecheck
npm test
npm run build           # ncc → skills/agent-friendly/dist/index.js
npm run format          # biome check --write (full repo)
npm run lint            # biome check (read-only)
```

`skills/agent-friendly/dist/` is **committed**: `npx skills add` ships it. CI fails when it has drifted from `src/`.

## Conventions

- **Exact-pinned deps** in `package.json` (no `^`, no `latest`), so bundles are reproducible.
- **No runtime dependencies**: ncc bundles everything, so packages go in `devDependencies`. One in `dependencies` would be downloaded by every `npx` run.
- **CLI contract**: piped output with no flag is JSON, `--summary` is one line, and exit code 2 means bad arguments. Installed hooks and scripts rely on all three.
- **File length**: `src/**/*.ts` stays ≤ 300 lines (lefthook and CI).
- **No comments** explaining _what_ the code does. Only _why_.
- **Vendored code is exempt** from Biome (`biome.json` excludes `src/scoring/` and `src/constants/`): upstream owns its style, so don't reformat it from an editor either.

## Why `skills/agent-friendly/SKILL.md` and not root SKILL.md?

The `vercel-labs/skills` CLI copies the whole directory holding SKILL.md. At the root that would ship `package.json`, `src/` and `node_modules/`; here it ships only SKILL.md and `dist/`.

## npm package

`npx agent-friendly-code` runs `skills/agent-friendly/dist/index.js`, the committed bundle, so there is no second copy to keep in sync. `files` in `package.json` lists what ships. The package is named after the site and the upstream repo; it is published from this repo only.

## Versioning

Semver tags plus a floating major tag. A precise tag (`v0.1.6`) never moves; the floating tag (`v0`, later `v1`) is repointed to the latest release of that major. Consumers pick a ref with the CLI's `#<ref>` fragment: after `@` it accepts only a full version or SHA, and reads `v0` as a skill name. The skill's version is independent of upstream's: a `tasks/0.5.0/...` link on upstream is upstream's milestone.

Every release tag gets a dated `CHANGELOG.md` section (bullets moved out of `## [Unreleased]`); [CONTRIBUTING.md](./CONTRIBUTING.md#release-flow) has the steps.

`#<ref>` support lives in [`parser.ts`](https://github.com/vercel-labs/skills/blob/v1.12.2/src/sources/parser.ts) (`parseFragmentRef`) and [`git.ts`](https://github.com/vercel-labs/skills/blob/v1.12.2/src/sources/git.ts), and their docs don't mention it (checked against `skills@1.12.2`) — re-check on a CLI upgrade.

## Self-containment rule

The skill must keep working with no network access to the [agent-friendly-code](https://github.com/hsnice16/agent-friendly-code) web app. Bundle whatever scoring code is required. The web app is **not** contacted at runtime.

## Vendored scorer (sync rule)

`src/scoring/` and `src/constants/` are vendored copies of `lib/scoring/` and `lib/constants/scoring.ts` from the upstream [`agent-friendly-code`](https://github.com/hsnice16/agent-friendly-code) repo. There is no automatic sync — when upstream changes a signal, weight, or `scorer.ts` shape, those changes are copied here by hand and logged under `## [Unreleased]` in `CHANGELOG.md`.

Upstream's [`AGENTS.md` → Sibling repos](https://github.com/hsnice16/agent-friendly-code/blob/main/AGENTS.md#sibling-repos) owns the propagation rule. On drift, upstream wins, **except** for the deliberate prunes below.

**Local prunes from upstream** (intentional, do not re-add on sync):

- `src/constants/scoring.ts` — only `SCORE_THRESHOLD_MID`, `SCORE_THRESHOLD_GOOD`, and `DEFAULT_SUGGESTION_LIMIT` are kept. Every other upstream constant sizes website UI (pagination, list limits, search length); nothing in `lib/scoring/` imports them.
- `src/scoring/weights.ts` — `MODEL_BY_ID` (a `Record<ModelId, ModelProfile>`) is dropped; the skill iterates `MODELS` and never indexes by id, and ncc does not tree-shake the eager `Object.fromEntries` call.

When syncing upstream changes, copy the substantive change (new signal, weight tweak, scoring-logic edit) and re-apply these prunes on top.

If upstream publishes the scorer as a package, depend on it and delete the vendored copy.

## Security

The skill reads files under the resolved repo root and nothing else: no writes, no network, no credentials, no code from the scored repo is run. Text that can hold a file or folder name goes through `src/terminal.ts` before it is printed. The scorer treats the tree as untrusted — symlinks that leave the root are not followed, walks never descend into a linked folder, only regular files are read, and each read stops at 1 MiB.

Report a vulnerability — e.g. a way to execute code from the scored repo or read outside its root — as [`.github/SECURITY.md`](./.github/SECURITY.md) says, not in a public issue.
