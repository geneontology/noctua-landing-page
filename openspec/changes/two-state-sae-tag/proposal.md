# Proposal

## Why

The landing page treats the `annotation-editor-sae` model tag as three states: `true` (a Standard Annotations model), `false` (a GO-CAM model) and no tag (shown as "not yet tagged", offering both editors). Most production models carry no tag, so most rows showed the third state (#146). The curators decided there are only two kinds of model: a model tagged `true` is a Standard Annotations model, and every other model is a GO-CAM model. For the same reason, a model created for the Visual Pathway Editor should carry no tag at all, not `false`.

## What Changes

- A model tagged `annotation-editor-sae` `true` takes the Standard Annotations path. Every other model, tagged `false` or not tagged, takes the GO-CAM path. The "not yet tagged" state is removed.
- The results table shows the Standard Annotations icon for a model tagged `true` and the GO-CAM icon for every other model.
- The Actions menu offers only the Standard Annotations editor for a model tagged `true`, and only the Visual Pathway Editor for every other model.
- `Create` for the Visual Pathway Editor sends no tag. `Create` for the Standard Annotations Editor still sends `annotation-editor-sae` `true`.
- The specs are brought up to date: they still describe an older Actions menu ordered by GPAD conformance and an untagged create request, and had no requirement for the editor icon.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `model-actions`: the Actions menu items now depend on the SAE tag, and the create request tags Standard Annotations models.
- `results-table`: each row shows which editor its model belongs to.

## Out of scope

- Tagging or re-tagging existing models.
- Copy Model: a copy carries no tag, as before, so it is a GO-CAM model.
- Filtering the search by the tag.
