## MODIFIED Requirements

### Requirement: Actions menu items and default order
For a model whose search result does not mark it as a Standard Annotations model (`annotation-editor-sae` is `false`, absent or any value other than `true`), the Actions menu SHALL list exactly these items in this order: `Visual Pathway Editor`, `Graph Editor`, `Pathway Viewer`, `Copy Model`, `Annotation Preview`.

#### Scenario: Unmarked model
- **WHEN** the curator opens the Actions menu for a model whose search result carries no `annotation-editor-sae` value
- **THEN** the items are `Visual Pathway Editor`, `Graph Editor`, `Pathway Viewer`, `Copy Model`, `Annotation Preview`

#### Scenario: Model tagged false
- **WHEN** the curator opens the Actions menu for a model whose search result has `annotation-editor-sae` `false`
- **THEN** the items are `Visual Pathway Editor`, `Graph Editor`, `Pathway Viewer`, `Copy Model`, `Annotation Preview`

### Requirement: Create model request
Activating either create button SHALL send one Barista m3Batch `model add` request, form-encoded, to the privileged batch endpoint, carrying the curator's token, `intention=action`, and the curator's group as `provided-by` when the curator has one. For `STANDARD ANNOTATIONS EDITOR` the request's arguments SHALL carry exactly one value, `annotation-editor-sae` `true` typed `xsd:boolean`; for `GO-CAM VISUAL PATHWAY EDITOR` the arguments SHALL be empty.

#### Scenario: Create sends model add
- **WHEN** the signed-in curator activates `GO-CAM VISUAL PATHWAY EDITOR`
- **THEN** exactly one m3Batch request is sent whose `token` is the curator's token and whose requests are a single `model add` with empty arguments

#### Scenario: Standard Annotations create is tagged
- **WHEN** the signed-in curator activates `STANDARD ANNOTATIONS EDITOR`
- **THEN** exactly one m3Batch request is sent whose requests are a single `model add` with the one value `annotation-editor-sae` `true` typed `xsd:boolean`

## ADDED Requirements

### Requirement: Standard Annotations models' Actions menu
For a model whose search result has `annotation-editor-sae` `true`, the Actions menu SHALL list exactly these items in this order: `Standard Annotations Editor`, `Graph Editor`, `Annotation Preview`.

#### Scenario: Model tagged true
- **WHEN** the curator opens the Actions menu for a model whose search result has `annotation-editor-sae` `true`
- **THEN** the items are `Standard Annotations Editor`, `Graph Editor`, `Annotation Preview`, with no `Visual Pathway Editor`, `Pathway Viewer` or `Copy Model`

## REMOVED Requirements

### Requirement: GPAD-conforming models lead with the standard annotations editor
**Reason**: The search service does not report GPAD conformance, so the menu never depended on it; the menu now depends on the `annotation-editor-sae` tag.
**Migration**: See `Standard Annotations models' Actions menu` and `Actions menu items and default order`.
