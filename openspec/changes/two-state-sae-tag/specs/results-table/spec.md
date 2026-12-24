## ADDED Requirements

### Requirement: Editor mark
Each row, and each card on narrow screens, SHALL show an icon before the model's title saying which editor the model belongs to. A model whose search result has `annotation-editor-sae` `true` SHALL show a violet list icon labelled `Standard Annotations model`. Every other model, tagged `false` or not tagged, SHALL show a blue hierarchy icon labelled `GO-CAM (Visual Pathway) model`. The label SHALL be the icon's tooltip and its accessible name.

#### Scenario: Standard Annotations model
- **WHEN** a model's search result has `annotation-editor-sae` `true`
- **THEN** its row shows the list icon, with the tooltip `Standard Annotations model`

#### Scenario: Untagged model
- **WHEN** a model's search result carries no `annotation-editor-sae` value
- **THEN** its row shows the hierarchy icon, with the tooltip `GO-CAM (Visual Pathway) model`

#### Scenario: Model tagged false
- **WHEN** a model's search result has `annotation-editor-sae` `false`
- **THEN** its row shows the hierarchy icon, with the tooltip `GO-CAM (Visual Pathway) model`
