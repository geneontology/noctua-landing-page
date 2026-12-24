# Design

## Context

`/search/models` returns `annotation-editor-sae: true` on a tagged model and leaves the key out otherwise. The landing page read the value as three states (`true`, `false`, absent) for both the editor icon and the Actions menu, and its create request tagged a Visual Pathway Editor model `false`.

## Decisions

1. **Read the tag as a boolean.** A search result is a Standard Annotations model only when `annotation-editor-sae` is `true` (boolean or the string `"true"`). `false`, a missing key and any other value all read as a GO-CAM model. The row model carries one boolean, not a tri-state value.
2. **One icon and one editor per kind.** With two kinds of model, the icon and the editor link follow the boolean directly. The "not yet tagged" icon and the menu branch that offered both editors are removed.
3. **Tag only Standard Annotations creates.** The Visual Pathway Editor create sends empty arguments, so the model reads as GO-CAM because it has no tag. Sending `false` would add a second value that means nothing different, and a model tagged `false` that is later built in the Standard Annotations Editor could end up holding both `true` and `false`.

## Risks / Trade-offs

- A Standard Annotations model created before the tag existed, and not tagged since, reads as GO-CAM: it shows the GO-CAM icon and its Actions menu offers only the Visual Pathway Editor. Tagging those models is outside this change.
