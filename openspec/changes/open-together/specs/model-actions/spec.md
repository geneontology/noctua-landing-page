# Spec Delta

## ADDED Requirements

### Requirement: Open several models together
While at least one model is ticked, the results bar SHALL show `<n> selected`, an `Open together` button and a `Clear selection` button. `Open together` SHALL open the ticked models in the Multi GO-CAM Editor in a new tab, in the order they were ticked, with the curator still logged in.

#### Scenario: Three models
- **WHEN** the curator ticks three models and activates `Open together`
- **THEN** a new tab opens the Multi GO-CAM Editor with those three models

#### Scenario: Nothing ticked
- **WHEN** no model is ticked
- **THEN** the results bar shows neither button

#### Scenario: Clear
- **WHEN** the curator activates `Clear selection`
- **THEN** no model is ticked
