# Tasks

## 1. Tooling setup

- [x] 1.1 Add `.nvmrc` containing `24`. Verify that `node --version` locally matches major 24.
- [x] 1.2 Hand the user the install command: `npm i -D --save-exact @fission-ai/openspec@1.15.0`, then `npm i -D knip`. Then add the `"openspec": "openspec"` and `"knip": "knip"` scripts. Verify that `npx openspec --version` prints `1.15.0` and `npx knip --version` runs (design decisions 9, 10).

## 2. Knip

- [x] 2.1 Add `knip.jsonc` (design decisions 10, 11): `$schema`, `ignore: ["workbenches/**"]`, and `ignoreIssues` for exports and types under the four shared VPE paths. Run `npm run knip` and save the findings, grouped by category. Verify that no finding comes from `workbenches/` or a known entry point (`src/main.tsx`, `tests/setup.ts`, `e2e/*.spec.ts`, the config files). If one does, fix the config and re-run.
- [x] 2.2 Report the findings to the user before deleting anything, flagging any that look like false positives.
- [x] 2.3 Remove the unused files and the unused exports/types outside the shared VPE paths, as agreed in 2.2. Verify that `npm run type-check`, `npm run lint` and `npm run test` pass.
- [x] 2.4 For unused or unlisted dependencies, hand the user the `npm uninstall` / `npm i` commands. Verify that `npm run knip` exits 0.
- [x] 2.5 Verify that the cleanup didn't break the build: `npx vite build --mode production --outDir <scratch dir>` succeeds.

## 3. Workflow: core checks

- [x] 3.1 Add `.github/workflows/ci.yml` with the triggers, permissions and concurrency from design decision 7, and the `checks` job (decisions 1, 2, 9, 10): pinned checkout and setup-node (`node-version-file: .nvmrc`, `cache: npm`), then `npm ci`, `npx openspec validate --all --no-interactive`, `npm run type-check`, `npm run lint`, `npm run knip`, `npm run test` and `npx vite build --mode production`. Verify that the YAML parses.

## 4. Workflow: security checks

- [x] 4.1 Add the `secret-scan` job (design decision 3) and a `.gitleaks.toml` with `[extend] useDefault = true` (decision 4). Verify that the YAML parses and that `gitleaks git --redact --log-opts="-40" .` is still clean locally.
- [x] 4.2 Add the `dependency-review` job (design decision 5), pull requests only. Verify that the YAML parses.
- [x] 4.3 Add `.github/dependabot.yml` for `github-actions`, weekly (design decision 6). Verify that the YAML parses.

## 5. Workflow: OpenSpec gate and summary

- [x] 5.1 Add the `changes` and `openspec-change` jobs (design decision 8). Verify that the YAML parses.
- [x] 5.2 Add the `ci-passed` job (design decision 1), needing every other job. Verify that the YAML parses.
- [ ] 5.3 After the user OKs it, create the `no-spec` label in the repo. Verify with `gh label list`.

## 6. Docs

- [x] 6.1 Update `CLAUDE.md`: add `npm run knip` to Commands, and a short CI note (what `ci.yml` runs, `ci-passed`, the `no-spec` label, and that unused exports in the shared VPE copies are exempt from Knip). Verify that the commands it lists run as written.

## 7. Verification

- [ ] 7.1 After the user approves the PR text, push the branch and open the PR into `main`. Verify that every job passes and `ci-passed` is green. If the build fails on missing `VITE_*` values, add placeholders in that step's `env` and re-run.

## Workflow follow-up

- Open a tracking issue in this repo, mirroring the Visual Pathway Editor's CI issue, and reference it from the proposal and PR.
- Later steps, as separate changes: Prettier format pass and check; Playwright E2E job.
- Archive the change after merge.
