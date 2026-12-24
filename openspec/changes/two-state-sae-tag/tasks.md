# Tasks

## 1. Two-state tag

- [x] 1.1 Read `annotation-editor-sae` as a boolean in the search mapping: `true` only for `true` or `"true"` (design decision 1).
- [x] 1.2 Show the Standard Annotations icon for a tagged model and the GO-CAM icon for every other model; remove the "not yet tagged" icon (decision 2).
- [x] 1.3 Make the Actions menu offer only the Standard Annotations editor for a tagged model and only the Visual Pathway Editor for every other model (decision 2).

## 2. Create

- [x] 2.1 Send empty arguments for a Visual Pathway Editor create; keep `annotation-editor-sae` `true` for a Standard Annotations create, and remove the now-unused `false` tag (decision 3). Update the existing create expectations in the unit and e2e tests to match.
- [x] 2.2 Stop exporting `EditorMark`: nothing imports it, and Knip reports unused exports.

## 3. Verification

- [x] 3.1 `npm run type-check`, `npm run lint`, `npm run test` and `npx playwright test e2e/model-actions.spec.ts` pass, and `npx openspec validate two-state-sae-tag` passes.
- [ ] 3.2 In the browser, signed in: `GO-CAM VISUAL PATHWAY EDITOR` opens the new model in the Visual Pathway Editor, and the request (browser devtools, Network, the `m3BatchPrivileged` call) has a single `model add` with empty arguments. `STANDARD ANNOTATIONS EDITOR` sends `annotation-editor-sae` `true`. In the results, an untagged model shows the blue hierarchy icon and its Actions menu has `Visual Pathway Editor` and no `Standard Annotations Editor`.
