# Proposal

## Why

The repo has no CI, so a broken type-check, lint error, failing test, broken build, committed secret, vulnerable new dependency or dead code is only caught when someone notices by hand. The sibling Visual Pathway Editor repo already runs these checks on every pull request; this brings the landing page to the same baseline, and adds Knip, the next planned step there.

## What Changes

- Add a GitHub Actions workflow that runs on pull requests into `main` and `dev`, and on pushes to `main` and `dev`.
- **Checks job:** `npm ci`, then OpenSpec validate, type-check, lint, Knip, the unit tests and a production build check.
- **Secret scan job:** gitleaks scans the commits in the pull request, or the commits pushed, and fails on a detected secret. A `.gitleaks.toml` keeps gitleaks' default rules and allowlists only confirmed false positives.
- **Dependency review job (pull requests only):** fails when the pull request adds or updates a dependency with a known vulnerability of moderate severity or higher, in runtime or dev dependencies.
- **OpenSpec gate (pull requests only):** fails when a pull request changes app code under `src/` without touching `openspec/changes/`, unless it has the `no-spec` label (for small fixes). Adding or removing the label re-runs CI. A new `no-spec` label is created in the repo.
- **Knip:** add Knip with a config for this project, clean up the unused files, dependencies and exports it finds today, then fail CI on new ones.
- **`ci-passed` job:** sums up the other jobs, so branch protection only needs to require one check.
- Actions are pinned to commit SHAs, and a `dependabot.yml` keeps those pins current (GitHub Actions only, not npm).
- Pin Node 24 in `.nvmrc` and use it in CI.
- Add `@fission-ai/openspec` (pinned to `1.15.0`, as in the Visual Pathway Editor) and `knip` as devDependencies, so CI runs the same versions as local work.
- The build check writes to `dist/` in CI and is not committed. The `workbenches/` output stays built and committed by hand, because the Noctua server serves it from a `git pull` and doesn't build.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

_None._ CI is tooling only; app behaviour doesn't change, so the change skips specs. Knip cleanup only removes code nothing uses.

## Out of scope

- A Prettier format check: `prettier --check .` reports 77 files today, so the one-time formatting pass and the check are a later step.
- Playwright E2E in CI: a later step.
- Licence checks on dependencies.
- Failing on vulnerabilities already in the lock file (dependency review only checks what a pull request changes).
- Building or committing `workbenches/` output from CI.
- Branch protection rules (repo settings, not files).
- Trimming unused exports inside the files shared with the Visual Pathway Editor (see design decision 11).

## Impact

- New `.github/workflows/ci.yml`, `.github/dependabot.yml`, `.gitleaks.toml`, `.nvmrc` and `knip.jsonc`.
- `package.json` / `package-lock.json`: two new devDependencies, `knip` and `openspec` scripts, and any dependencies Knip shows are unused, removed.
- `src/` and `tests/`: unused files and exports removed. No behaviour change.
- `CLAUDE.md`: the Commands section gains `npm run knip`, and a short note on CI.
