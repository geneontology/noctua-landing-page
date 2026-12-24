# Proposal

## Why

Curators want to look at several GO-CAMs as one graph. The Multi GO-CAM Editor workbench does that, but
the models have to be given to it as a list of IDs. The results table is where curators find them.

## What Changes

- A checkbox for each model in the results
- An **Open together** button that opens the ticked models in the Multi GO-CAM Editor

Out of scope: ticking all results at once, and actions other than opening.

This needs the `noctua-multi-gocam-editor` workbench to be installed in Noctua. Without it the button
leads to a missing page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `results-table`: a checkbox before each title
- `model-actions`: opening several models at once

## Impact

- `src/features/models/`: a `modelSelection` slice, the results bar and the table
