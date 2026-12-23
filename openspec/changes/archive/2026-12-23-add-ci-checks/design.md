# Design

## Context

The workflow mirrors the one in the Visual Pathway Editor repo (same jobs, same pinned action SHAs, same gitleaks version), adapted to this repo and extended with Knip.

Checked locally on 2026-12-10, all passing:
- `npm run type-check` checks both `tsconfig.app.json` and `tsconfig.node.json`.
- `npm run lint` passes.
- `npm run test`: 750 Vitest tests in about 45s.
- `openspec validate --all --no-interactive`: 10 specs.
- `gitleaks git --redact --log-opts="-40" .` scans 35 commits, several of them "build" commits that add bundles, and finds no leaks.
- `npx vite build --mode production` in a clean `git archive` copy (no env files) writes to `dist/` and succeeds.

Other facts that shape the approach:
- `package-lock.json` is committed, so `npm ci` works.
- `npm run build` first deletes `workbenches/noctua-landing-page/public`, then type-checks and builds.
- The output directory comes from `VITE_OUTPUT_PATH`, falling back to `dist`. Only `.env.example` is committed, so CI builds to `dist/`, which is gitignored.
- OpenSpec is installed globally on the dev machine but is not a devDependency here. Knip is not installed.
- Entry points Knip must see:
  - `index.html` → `src/main.tsx`.
  - Vitest: `tests/**/*.test.{ts,tsx}` plus `tests/setup.ts`, from `vite.config.ts`.
  - Playwright: `e2e/`.
  - `eslint.config.js`, `vite.config.ts`, `playwright.config.ts`.
- `src/@noctua.core/`, `src/features/auth/`, `src/features/users/` and `src/features/search/` are copies of Visual Pathway Editor files (CLAUDE.md, "Shared Code with VPE").

## Goals / Non-Goals

**Goals:**
- One workflow that is green on its first run. It fails a PR when a core check fails, a secret is committed, a vulnerable dependency is added, or new unused code, files or dependencies appear.

**Non-Goals:**
- Changing how the app behaves. Knip cleanup only deletes what nothing references.

## Decisions

**1. Jobs: `changes`, `openspec-change`, `checks`, `secret-scan`, `dependency-review`, `ci-passed`.**
- `checks` runs `npm ci`, then OpenSpec validate, type-check, lint, Knip, unit tests and the build, as sequential steps on `ubuntu-latest`. The fast static checks come before the 45s test run.
- The other jobs run in parallel with it.
- `ci-passed` has `needs:` on all the others and `if: always()`. It fails if any of them failed or was cancelled; skipped jobs (the PR-only ones, on pushes) count as fine. Branch protection, if added later, requires only `ci-passed`.

**2. Build check runs `npx vite build --mode production`, not `npm run build`.**
Type-check already covers `tsc`, and `npm run build` would delete the committed `workbenches/` output in the runner's checkout for no reason.

**3. Secret scan: gitleaks binary, pinned and checksum-verified, scanning only the new commits.**
- Download gitleaks `8.30.1` (`gitleaks_8.30.1_linux_x64.tar.gz`) and check its sha256 (`551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb`) before extracting.
- Check out with `fetch-depth: 0`.
- Run `gitleaks git --redact --verbose --log-opts="<range>" .`. The range is the PR's `base.sha..head.sha`, or `before..sha` on a push, or just `sha` when `before` is empty or all zeros.

*Alternative:* `gitleaks/gitleaks-action`. Rejected: it needs a licence key for organisation repos.

**4. `.gitleaks.toml`: default rules only.**
`[extend] useDefault = true`. The local scan is clean, so no allowlist. If one is ever needed, scope it to the rule and path, and never exclude `workbenches/` wholesale.

**5. Dependency review on pull requests only.**
`actions/dependency-review-action` with `fail-on-severity: moderate` and `fail-on-scopes: runtime, development`. No licence settings. The repo is public, so the dependency graph it needs is on by default.

**6. Pinned actions and Dependabot.**
Pin to the same SHAs as the Visual Pathway Editor:
- `actions/checkout` v7.0.1 `3d3c42e5aac5ba805825da76410c181273ba90b1`
- `actions/setup-node` v7.1.0 `949feb2413d6458794dcd2491c4babbbce0c15c1`
- `actions/dependency-review-action` v5.0.1 `bbc44d14a204704ccc493733616cd1e93a0321ec`
- `dorny/paths-filter` v4.0.3 `ceb8a2b8f2d89434be7ff52d3de7ec3738c5cc9d`

`.github/dependabot.yml` updates only the `github-actions` ecosystem, weekly.

**7. Triggers and runtime.**
- `pull_request` into `main` and `dev`, with types `opened, synchronize, reopened, labeled, unlabeled`, so the `no-spec` label re-runs CI.
- `push` to `main` and `dev`.
- Node from `.nvmrc` (`24`, matching the local `v24.22.0`) with npm caching.
- Workflow-level `permissions: contents: read`.
- A `concurrency` group per ref cancels superseded runs.

**8. OpenSpec gate on pull requests.**
- A `changes` job (PRs only) runs `dorny/paths-filter` with two filters: `code: src/**` and `openspec-change: openspec/changes/**`.
- An `openspec-change` job fails when `code` is true, `openspec-change` is false and the PR has no `no-spec` label.
- Only `src/` counts as code, so test-only, CI-only and docs PRs never need the label.

**9. OpenSpec as a pinned devDependency.**
- Add `@fission-ai/openspec@1.15.0` (exact) and an `"openspec": "openspec"` script.
- CI runs `npx openspec validate --all --no-interactive`.

*Alternative:* `npx @fission-ai/openspec@1.15.0` without a devDependency. Rejected: it downloads on every run, and local and CI versions could drift.

**10. Knip: devDependency, `knip.jsonc`, `npm run knip` in CI.**
- Add `knip` (caret range of the current major) and a `"knip": "knip"` script.
- Rely on Knip's auto-enabled plugins (Vite, Vitest, Playwright, ESLint, TypeScript) for entry points and the `@/` / `@tests/` path aliases. Add explicit `entry`/`project` only if the first run shows a plugin missed something.
- `ignore`: `workbenches/**` (built bundles).
- CI runs `npm run knip`, which exits non-zero on any finding. That is how new dead code fails a PR.
- Cleanup goes by category:
  - Unused files: delete them.
  - Unused dependencies: remove them from `package.json`. The user runs the `npm uninstall`.
  - Unlisted dependencies: add them, or fix the import.
  - Unused exports and types: delete the export, or the code if nothing in the file uses it.
  - A false positive goes in `knip.jsonc` with a comment saying why. Do not use inline `@public` tags.

*Alternative:* run Knip non-blocking at first. Rejected: the cleanup is done in this change, so a blocking check is green on day one.

**11. Shared VPE copies: files and dependencies yes, exports no.**
- Knip reports unused files in `src/@noctua.core/`, `src/features/auth/`, `src/features/users/` and `src/features/search/`. Those files are deleted: this repo just keeps a smaller subset.
- Unused exports and types inside kept shared files are not trimmed. Editing them would make the copies drift from the Visual Pathway Editor, which CLAUDE.md asks to keep in step. They are excluded through Knip's `ignoreIssues` (`exports`, `types`) for those four paths.
- When the Visual Pathway Editor gets its own Knip step, the exclusion can be revisited in both repos together.
- If the installed Knip has no `ignoreIssues`, stop and ask before picking another mechanism. Whatever is used must exempt only exports and types, not keep whole files out of the unused-file check.

## Risks / Trade-offs

- [Knip false positives, e.g. a file only referenced from `index.html` or a CSS import] → The first run shows them. Fix the config, not the code. Each exclusion carries a comment.
- [Knip's cleanup removes something used in a way static analysis can't see, e.g. a `window.global_*` reader] → Type-check, lint, the unit tests and a production build all run after the cleanup. Anything ambiguous is reported to the user rather than deleted.
- [Knip findings in the shared copies grow quietly] → Accepted (decision 11); revisited with the Visual Pathway Editor.
- [gitleaks false positives in a future build commit's minified bundle] → Allowlist narrowly, as in decision 4.
- [`npm ci` fails if `package-lock.json` is out of sync after the devDependency installs] → The user runs the installs locally, so the lock is regenerated before the push.
