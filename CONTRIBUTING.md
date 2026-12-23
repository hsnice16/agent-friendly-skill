# Contributing

Read [AGENTS.md](./AGENTS.md) first: stack, commands, layout, the vendored-scorer sync rule and conventions. AI coding agents and humans are held to the same rules.

Run `npm run prepare-hooks` once after cloning; the hooks are in `lefthook.yml`, and CI (`.github/workflows/ci.yml`) repeats them plus a `dist/` drift check. Run `npm run build` before pushing source changes: `npx skills add` installs the committed `skills/agent-friendly/dist/`.

## Branches and commits

- Branches: `feat/`, `fix/`, `chore/`, `docs/` or `refactor/` plus a short kebab-case name.
- Commits: one logical change, imperative subject ≤ 72 characters, a body only when the why isn't obvious.
- Never skip hooks (`--no-verify`) or rewrite published commits.

## Pull requests

Open against `main` and keep the branch rebased. The description follows [the PR template](./.github/PULL_REQUEST_TEMPLATE.md). Aim for under ~300 changed lines; split larger work by layer (vendored scorer sync → skill runtime → CI).

A change that alters the score, the CLI output, or how `SKILL.md` tells agents to render the result gets a bullet under `## [Unreleased]` in [`CHANGELOG.md`](./CHANGELOG.md); its preamble says what doesn't.

Ready to merge when CI is green, a reviewer has approved, no comments are open, and the description is complete.

## Release flow

1. Set `version` in `package.json` (and `package-lock.json`) to `X.Y.Z`. Move bullets from `## [Unreleased]` into a new `## [X.Y.Z] - YYYY-MM-DD` section in `CHANGELOG.md` and update the compare links at its foot. Bump the exact-release example in `README.md`, and add `tasks/X.Y.Z/README.md`. Commit.
2. Tag the precise release: `git tag -a vX.Y.Z -m "vX.Y.Z" && git push origin vX.Y.Z`.
3. Repoint the floating major tag (`v0` during pre-1.0; `v1` after 1.0.0): `git tag -fa v0 -m "v0 → vX.Y.Z" && git push origin v0 --force`. Force-push is allowed for the **floating** tag only — never for the precise tag.
4. Pushing the precise tag runs `.github/workflows/publish.yml`, which publishes to npm. Check that it passed and that `npx --yes agent-friendly-code@X.Y.Z` runs.
5. Open a GitHub Release for the tag, mirror the changelog section into the description.

### First npm release (once)

npm can only trust a workflow for a package that already exists, so the owner publishes the first version by hand, before pushing its tag. The workflow skips a version that is already on npm.

1. With Node 24 and npm 11.15 or later, on a clean checkout of the release commit: `npm ci && npm login && npm publish`. This version has no provenance; npm issues that only from CI.
2. Trust the workflow: `npm trust github agent-friendly-code --repo hsnice16/agent-friendly-skill --file publish.yml --allow-publish`. The same form is on npmjs.com under the package's Settings → Trusted Publisher; tick direct `npm publish` there.
3. On npmjs.com, under Settings → Publishing access, choose "Require two-factor authentication and disallow tokens".
4. A new trust setup expires unless it publishes within 2 days, so do steps 2 and 3 just before the next release.

Later releases need no token, and npm adds provenance by itself ([npm docs](https://docs.npmjs.com/trusted-publishers)).

## Issues

- **Bugs**: use the bug-report template. Include the `npx skills add` ref you installed (`#vX.Y.Z` or `#v0`) or the npm version, your agent and its version, and the skill's JSON output if relevant.
- **Features**: open an issue before sending a PR for non-trivial changes.

## Security

See [`.github/SECURITY.md`](./.github/SECURITY.md).

## Conduct

Be decent. Disagree about code, not people.
