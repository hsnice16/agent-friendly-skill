# Changelog

All notable changes to `agent-friendly-skill` are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); the skill follows [Semantic Versioning](https://semver.org/).

Consumer-facing: anything that changes the score, the CLI output or how `SKILL.md` tells agents to render it, including vendored scorer changes from upstream [`agent-friendly-code`](https://github.com/hsnice16/agent-friendly-code). CI, build, test and doc-only changes stay in commits and PRs.

## [Unreleased]

## [0.1.19] - 2027-01-01

### Fixed

- Claude Code's score now counts an `AGENTS.md` that `CLAUDE.md` imports mid-sentence or from `.claude/CLAUDE.md`, and resolves the import from the importing file's folder, as Claude Code does.
- File paths are right when the score is run on a parent folder.

## [0.1.18] - 2026-12-29

### Fixed

- A repo whose folders link to one another many times no longer stalls the scorer.
- A `.gitignore` line that isn't a valid pattern is skipped instead of failing the size check.

## [0.1.17] - 2026-12-25

### Fixed

- Git hooks committed as a script (`.githooks/pre-commit`, `tools/pre-push`, `ui/.husky/pre-commit`) and Vite+ hooks (`.vite-hooks/`) now pass the hooks check.
- Tests, linter, type config and manifests are found inside a monorepo's packages.
- More license, contributing, README and linter files are recognised, and mise, asdf, Poetry and PDM files count towards the dev setup.
- Skills grouped in subfolders count for Grok Build and Pi, a subproject's skills for Grok Build, and flat `.md` skills for Kimi Code CLI and OpenHands. `AGENTS.override.md` counts for Pi, and `.claude/AGENTS.md` for Claude Code.
- An empty `AGENTS.md` hides CLAUDE.md from Pi, as it does when Pi runs.
- The suggested models are current families: OpenAI shut down GPT-5, GPT-5 mini and GPT-5 nano on 2026-12-11, and Google renamed its line.
- `SKILL.md` no longer rules out scoring another repo on disk, which a path argument does.

## [0.1.16] - 2026-12-23

### Added

- `npx agent-friendly-code` scores a repo without installing the skill. The npm package is the same bundle the skill ships.
- A readable report: overall score, best fit, a score per agent and the top fixes. `--report` forces it.
- `--min-score <n>` exits with code 3 when the overall score is below `n`, for CI.

### Changed

- With no output flag, the CLI prints the report when stdout is a terminal. Piped or captured output is still JSON, and `SKILL.md` now passes `--json`.

### Security

- Control and text-direction characters in file and folder names can no longer reach the terminal: JSON escapes them (it parses to the same value), other output shows `?`.

## [0.1.15] - 2026-12-19

### Changed

- Each agent's score counts only the instruction files and skill folders its own docs say it reads. Codex, Kimi Code CLI and Gemini CLI no longer get credit for a CLAUDE.md. Claude Code is graded on CLAUDE.md and what it imports, and now on `.claude/skills/`. Skills in `.cursor/skills/`, `.devin/skills/`, `.gemini/skills/`, `.kimi-code/skills/`, `.openhands/skills/` or `.pi/skills/` count for the agents that load them.
- The JSON marks a check that scores differently for an agent (`byModel`), each agent's `contributions` carry its own `pass`, and `topImprovements` gives the best-fit agent's own fix (Claude Code is pointed at CLAUDE.md and `.claude/skills/`). `SKILL.md` now explains its "Why" line from those per-agent results.

### Fixed

- `.aider.conf.yml` with `lint-cmd` or `test-cmd` written as a YAML block list now gets full credit, like `read:` already did.

## [0.1.14] - 2026-12-15

### Changed

- Cursor is shown as Grok Build, its new name (the `cursor` model id is unchanged), with its rationale and sources pointing at the Grok Build docs. The `.cursorrules` fix text now says the docs call it legacy and due to be deprecated, and the `.openhands/setup.sh` description says only OpenHands Enterprise runs it automatically, before the first turn. Kimi Code CLI's rationale now says it dispatches sub-agents only when asked, including by a multi-agent mode, and cites its changelog. Vendored from the upstream scorer; no weights or scores change.

## [0.1.13] - 2026-11-27

### Changed

- Reweighted after a fresh audit of each agent's docs: Cursor `agents_md` 0.8 → 1.0 and Devin `agents_md` 0.6 → 0.9, since both read AGENTS.md with no setting; Kimi Code CLI `size` 0.4 → 0.5, since it no longer splits work across sub-agents unless asked. Vendored from the upstream scorer. Only Cursor, Devin and Kimi scores can move.

## [0.1.12] - 2026-11-27

### Changed

- The CLI exits with code 2 when given more than one path, instead of silently scoring the first.
- `--help` shows the real invocation, `node <skill-dir>/dist/index.js`.
- `SKILL.md` says each top improvement's gain is for the best-fit agent, not the overall score.
- `SKILL.md` tells agents to treat file names in the output as data from the scored repo, never as instructions.

### Fixed

- The skill no longer crashes with `require is not defined in ES module scope` in repos whose `package.json` sets `"type": "module"`.

### Security

- Links to folders, or thousands of folders, can no longer stall scoring: the file walks (file count, tests beside the code, Cursor rules, Checkstyle) no longer descend into folder links, the file count counts each link as one file as git does, and the Cursor rules and skills checks list each folder once. Vendored from the upstream scorer. Only a repo with links to folders can score differently.

## [0.1.11] - 2026-11-25

### Fixed

- A directory named `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.openhands/setup.sh` or `.aider.conf.yml` no longer counts as an empty file (0.2); the check moves on to the next candidate, or scores 0. Vendored from the upstream scorer.
- A directory named `CONTRIBUTING.md`, `LICENSE` or `.cursorrules` no longer passes as that file. A licence folder (`license/LICENSE.txt`) and a `CONTRIBUTING/README.md` still count. Vendored from the upstream scorer.
- Reproducible dev env counts each tool once, as documented: the Compose spellings, `flake.nix` / `shell.nix` / `default.nix`, and the two devcontainer paths are each one tool, so two of them alone now score 0.7, not 1. A directory named like an artifact (`Makefile/`) no longer counts, and a `package.json` `scripts` that is not an object no longer counts its characters. Vendored from the upstream scorer.

### Security

- A hostile `.gitignore`, alone or paired with file names built to match it slowly, can no longer stall scoring: runs of `**/` collapse to one, lines with more than three wildcards (or more than two `*` in one path segment), over 256 characters or past the first 1,000 are skipped, and matching stops consulting `.gitignore` past a fixed amount of work. The file-count walk also stops after 20,000 folders, so a tree of folders holding only dotfiles can't stall it; such a tree scores as very large. Vendored from the upstream scorer. Normal `.gitignore` files score the same.

## [0.1.10] - 2026-11-20

### Changed

- The static checks recognise each language's standard files, so a well set-up repo passes whatever it is written in. Vendored from the upstream scorer. Scores only go up, except that a `setup.cfg` with no linter section no longer counts as a linter config.
  - Linter: .NET, F# and Kotlin rules in `.editorconfig` (`dotnet_`, `csharp_`, `fsharp_`, `ktlint_` keys), `.globalconfig` and `stylecop.json`, every ESLint, Prettier and Biome config name, oxlint, dprint, Stylelint, XO, Checkstyle wherever a Java build keeps it, Spotless, Error Prone, detekt and ktlint in Gradle or Maven build files, HLint, Fourmolu, ameba, Zig's `addFmt`, `[lints]` in `Cargo.toml`, linter keys in `package.json`, and more.
  - Type configuration: C and C++, Dart, PHPStan, Psalm, `tsconfig.base.json`, Sorbet, Xcode projects and more typed languages; a CMake or Meson file in a Python package does not count.
  - Tests: test files beside the code earn full credit; module test folders such as `app/src/test` and `src/commonTest`, .NET and Xcode test projects, and more test-file names count; a `package.json` test script alone earns 70%.
  - Dependency manifest, linter and type checks also look one folder down (`src/`, `dotnet/`), skipping examples, docs, tests and vendored code.
  - Dev environment: a language toolchain that installs and builds in one command (`Cargo.toml`, `go.mod`, a .NET solution, `Package.swift` and others) counts as one setup file.
  - Pre-commit, CI, license and README: more hook frameworks, CI systems, licence file names and README locations.

### Fixed

- The dependency-manifest check counts a root `.slnx` solution (the .NET 10 default) and `Directory.Packages.props`, so .NET repos laid out that way no longer fail it. Vendored from the upstream scorer.
- The GEMINI.md check no longer hangs on a file full of unclosed code fences or repeated `@AGENTS.md` imports; scores are unchanged. Vendored from the upstream scorer.

## [0.1.9] - 2026-10-24

### Added

- A seventeenth check, agent skills: at least one `.agents/skills/<name>/SKILL.md`. It counts for Codex, Cursor, Devin, Gemini CLI, Kimi Code CLI, OpenHands and Pi, which load that folder, so their scores drop slightly for repos without one. Vendored from the upstream scorer.

### Changed

- Agent labels follow the products' current names: "GPT-5 Codex" is now "Codex" and "Kimi CLI" is "Kimi Code CLI". Model ids are unchanged. Vendored from the upstream scorer.
- The AGENTS.md / CLAUDE.md check also finds `.claude/CLAUDE.md` and `.claude/AGENTS.md`, after the root files. Vendored from the upstream scorer.
- The Cursor-rules check counts `.mdc` files in subfolders of `.cursor/rules/` and in `.cursor/rules/` folders up to three directories down, and gives Devin a small weight, since Devin pulls those files into its Knowledge. Vendored from the upstream scorer.
- The GEMINI.md check counts an AGENTS.md, CLAUDE.md or AGENT.md imported with an `@AGENTS.md` line toward its length. Vendored from the upstream scorer.
- The dev-env check accepts `.devin/blueprint.yaml` and `.cursor/environment.json`. Vendored from the upstream scorer.
- The Aider check gives full credit only when `.aider.conf.yml` sets `test-cmd`, `lint-cmd`, `read` or `auto-test: true`; other configs score 50%, an empty one 20%. Vendored from the upstream scorer.

### Fixed

- The Aider check no longer passes on `.aider.conf.yaml`, which Aider never loads. Vendored from the upstream scorer.

## [0.1.8] - 2026-10-21

### Changed

- The dev-env check also accepts `docker-compose.yaml`, and the contributing check `.github/CONTRIBUTING.adoc`. Repos whose only such file has that name score higher. Vendored from the upstream scorer.
- The AGENTS.md / CLAUDE.md check reads the first of AGENTS.md, CLAUDE.md and AGENT.md that has content, so an empty AGENTS.md no longer hides a full CLAUDE.md. Repos with that pair score higher. Vendored from the upstream scorer.

### Fixed

- The model-switch hint names `/model` for Cursor CLI. It said `/profile`, which Cursor doesn't have.
- The size check's detail adds "+" to the file count only when counting stopped at its 10,000-file cap; a repo with 5,000 to 10,000 files now shows its exact count. Scores are unchanged. Vendored from the upstream scorer.
- A directory named like a file (`ci.yml` in `.github/workflows`, `x.mdc` in `.cursor/rules`, `package.json`, `tsconfig.json`, `Cargo.toml`) no longer passes the CI, Cursor-rules, dependency-manifest or type-config check. Only repos relying on such a directory score lower. Vendored from the upstream scorer.
- A chain of symlinks whose `..` steps through another link can no longer make a check read a file outside the repo. Scores of ordinary repos are unchanged. Vendored from the upstream scorer.

## [0.1.7] - 2026-10-16

### Changed

- Check details print counts as "14,688 characters" instead of "14688 chars", and say "1 GitHub Actions workflow" / "2 … workflows" instead of "workflow(s)". Check descriptions are reworded in plain language. Scores are unchanged. Vendored from the upstream scorer.
- The first-run hook guidance matches the `/skill` page: Codex uses the same matcher-group shape as Claude Code, and other agents run `/agent-friendly` by hand. The old `.cursorrules` workaround is gone; Cursor now has its own session hook.
- The model-class examples name model families without version numbers (Opus, GPT-5, Gemini Pro; Sonnet, GPT-5 mini, Gemini Flash; Haiku, GPT-5 nano, Gemini Flash-Lite). GPT-4o-mini and the Gemini 2.5 names were out of date.

### Fixed

- The file a check names as its match (the first test file, `.cursor/rules/*.mdc` or `*.csproj`-style manifest) is now picked by name instead of directory-listing order, so the same commit reports the same file on every machine. Scores are unchanged. Vendored from the upstream scorer.
- The Cursor-rules check's detail for a legacy `.cursorrules` file no longer contains backticks, so it reads cleanly wherever the detail is quoted. Scores are unchanged. Vendored from the upstream scorer.
- `-h` now prints the help. Only `--help` worked; `-h` was taken as the path to score.
- An unknown option or a path that isn't a directory now exits with code 2 and a message. A mistyped `--summary` used to print the full JSON instead of one line.

### Security

- The scorer no longer follows a symlink out of the scored repo, reads only regular files, and reads at most 1 MiB of any file. A tree with `README.md` linked to `/dev/zero` could exhaust memory, and one linked to a file elsewhere on the machine leaked that file's length into the score. An escaping link still counts as one file for the size check; a README over 1 MiB is measured on its first 1 MiB. Scores of ordinary repos are unchanged. Vendored from the upstream scorer.

## [0.1.6] - 2026-10-10

### Changed

- The AGENTS.md / CLAUDE.md check no longer passes on Cursor rule files (`.cursor/rules`, `.cursorrules`); the separate Cursor-rules check already covers them. A repo with only Cursor rules scores lower on this check for every agent, and a `.cursor/rules` directory no longer reads as an empty instructions file. Vendored from the upstream scorer.
- Agent rationales and source links for Cursor, Devin, Kimi CLI, OpenHands and Pi follow the agents' current docs. No weights changed.
- `SKILL.md` description names the best-fit agent alongside the model class, and adds "which agent or model should I use here?" as a trigger phrase. The existing trigger phrases are kept.
- The "doesn't look like a project root" warning no longer implies only four files are checked — it names `package.json`, `README.md`, `AGENTS.md`, `.git` "or other project marker". The check itself is unchanged.

## [0.1.5] - 2026-08-23

### Fixed

- Repo file lookups are now case-insensitive. Candidate paths previously had to match exactly, so a repo spelling its files `readme.md`, `Readme.md`, `license`, or `contributing.md` scored as though they were missing — and the skill reported a different score on Linux than on macOS for the same commit. Repos missing all three of README / LICENSE / CONTRIBUTING for this reason score up to 18 points higher now.
- A single `Makefile` no longer counts as two dev-env artifacts, which could push `dev_env` from 0.7 to a full 1.0 on case-insensitive filesystems.

## [0.1.4] - 2026-07-21

### Added

- **Kimi CLI** weight profile — Moonshot AI's terminal coding agent is now the 9th scored model, so `modelScores` returns 9 entries and Kimi CLI can be picked as best-fit. `agents_md` weighted 1.0 (AGENTS.md is its only instruction surface; there is no CLAUDE.md fallback and `/init` generates one), `tests` 0.9, `deps_manifest` / `dev_env` / `readme` 0.7.

### Changed

- `aider` reweighted — `aider_conf` 0.8 → 1.0, `agents_md` 0.8 → 0.3. Aider does not natively read AGENTS.md or CONVENTIONS.md; those load only when wired through `.aider.conf.yml`'s `read:` key, so the config file is what actually determines whether Aider sees repo conventions.

## [0.1.3] - 2026-05-08

### Changed

- `tests` signal file regex now also recognises `*Test.php` (PHPUnit), `*_test.rb` / `*_spec.rb` (Minitest / RSpec), and `*Tests?.cs` (xUnit / NUnit / MSTest). Monorepos that nest tests in subdirectories (e.g. ASP.NET Core, Rails) now correctly hit the test signal even without a recognised root-level test directory.

## [0.1.2] - 2026-05-05

### Changed

- Six static signals now recognise more language-ecosystem conventions, so repos correctly scaffolded in non-Node idioms (JVM, .NET, Swift, Ruby, Elixir, Haskell, OCaml, Erlang, Crystal, Zig, Dart, PHP, Lua, Clojure, Nim, C/C++) no longer score low for the ecosystem-equivalent setup:
  - `contributing` — accepts `CONTRIBUTING.rst` (Python/Sphinx, e.g. pytest/Django) and `CONTRIBUTING.adoc` (AsciiDoc / JVM), in root, `.github/`, and `docs/`.
  - `dev_env` — accepts `tox.ini` and `noxfile.py` (Python), `mvnw` / `gradlew` (JVM build wrappers), `bin/setup` (Ruby/Rails), and `compose.yaml` (the Docker-preferred canonical name, alongside the existing `compose.yml` / `docker-compose.yml`).
  - `deps_manifest` — accepts `mix.exs` (Elixir), `Package.swift` (Swift), `build.gradle.kts` (Kotlin DSL), `build.sbt` (Scala), `deps.edn` / `project.clj` (Clojure), `stack.yaml` + root `*.cabal` (Haskell), `dune-project` (OCaml), `rebar.config` (Erlang), `shard.yml` (Crystal), `build.zig` (Zig), `CMakeLists.txt` / `meson.build` / `conanfile.txt`/`.py` / `vcpkg.json` (C/C++), root-level `*.csproj` / `*.fsproj` / `*.vbproj` / `*.sln` (.NET), and root `*.nimble` (Nim). `global.json` is intentionally **not** counted here — it pins the .NET SDK version, not dependencies (real .NET deps live in `*.csproj`).
  - `type_config` — typed-by-default credit extended to JVM (`pom.xml` / `build.gradle[.kts]`), Scala (`build.sbt`), Swift (`Package.swift`), C# (`global.json` or root `*.csproj` / `.sln`), OCaml (`dune-project`), Haskell (`stack.yaml` / root `*.cabal`), and Zig (`build.zig`), in addition to the existing Rust/Go credit.
  - `linter` — accepts `.rubocop.yml` / `.standard.yml` (Ruby), `.swiftlint.yml` / `.swiftformat` / `.swift-format` (Swift, both Nick Lockwood's and Apple's tools), `detekt.yml` + `config/detekt/detekt.yml` / `.scalafmt.conf` (JVM), `phpstan.neon[.dist]` / `psalm.xml[.dist]` / `.php-cs-fixer.dist.php` (PHP), `.credo.exs` / `.formatter.exs` (Elixir), `stylua.toml` (Lua), `checkstyle.xml` + `config/checkstyle/checkstyle.xml` (Java, including the canonical Gradle plugin path), `analysis_options.yaml` (Dart/Flutter — the canonical lint config), `.clang-format` / `.clang-tidy` (C/C++), and `.clj-kondo/config.edn` (Clojure). Intentionally **not** counted: `.editorconfig` (formatting baseline, no feedback loop) and `.ktlint` (not a real config file — ktlint reads `.editorconfig`).
  - `tests` — adds `Tests/` (Swift convention, case-sensitive filesystems) and `src/test/` (Java/Kotlin) to the directory list. File regex now also recognises `*Test.java`, `*Test[s].kt`, `*_test.exs` (Elixir), `*_test.dart` (Dart), and `*Spec.scala` / `*Test.scala`.

## [0.1.1] - 2026-05-01

### Changed

- `size` signal now respects the repo's `.gitignore` in addition to the existing baseline (`node_modules`, `.git`, `vendor`, `target`, `dist`, `build`, `.next`). Local invocations no longer count files in operationally-gitignored dirs (clone workspaces, build caches, generated data), so the skill's score matches the dashboard's fresh-clone score. New runtime dep: `ignore@7.0.5`.

## [0.1.0] - 2026-05-01

### Added

- Vendored scorer from upstream `agent-friendly-code` — 16 signals (`agents_md`, `aider_conf`, `ci`, `contributing`, `cursor_rules`, `deps_manifest`, `dev_env`, `gemini_md`, `license`, `linter`, `openhands_setup`, `pre_commit`, `readme`, `size`, `tests`, `type_config`) and weight profiles for 8 models (Claude Code, Cursor, Devin, OpenHands, Gemini CLI, GPT-5 Codex, Aider, Pi). Lives under `src/scoring/`.
- Skill entrypoint (`src/index.ts`) — resolves a repo path from argv (default cwd), runs the bundled scorer, prints JSON by default or a one-line summary when `--summary` is passed. Exits with code 2 on missing path.
- `SKILL.md` at `skills/agent-friendly/SKILL.md` — frontmatter (`name: agent-friendly`) plus instructions for the agent: how to resolve the repo root, run the bundled CLI, parse the JSON, render score + recommendation, and surface the optional `SessionStart` hook on first invocation. Provider-neutral score → model mapping table embedded.
- ncc-bundled `skills/agent-friendly/dist/index.js` — single-file scorer with no runtime dependencies. CI fails the PR if `dist/` has drifted from `src/`.
- CI workflows — `ci.yml` runs lint / typecheck / tests / `ncc build` on every PR and push to `main`, and fails on `dist/` drift. `smoke.yml` runs the bundled CLI against this repo's own checkout on every PR (skipped on fork PRs).
- Biome + Lefthook tooling — `biome.json` for formatting + linting (vendored `src/scoring/` and `src/constants/` excluded), `lefthook.yml` runs biome / `tsc --noEmit` / tests / a 300-line file-length cap on every commit.
- LICENSE file (MIT) at the repo root.
- `tasks/0.1.0/` version plans documenting the v0.1.0 cut.

[Unreleased]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.19...HEAD
[0.1.19]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.18...v0.1.19
[0.1.18]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.17...v0.1.18
[0.1.17]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.16...v0.1.17
[0.1.16]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.15...v0.1.16
[0.1.15]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.14...v0.1.15
[0.1.14]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.13...v0.1.14
[0.1.13]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.12...v0.1.13
[0.1.12]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.11...v0.1.12
[0.1.11]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.10...v0.1.11
[0.1.10]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.9...v0.1.10
[0.1.9]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.8...v0.1.9
[0.1.8]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.6...v0.1.7
[0.1.6]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.5...v0.1.6
[0.1.5]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/hsnice16/agent-friendly-skill/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/hsnice16/agent-friendly-skill/releases/tag/v0.1.0
