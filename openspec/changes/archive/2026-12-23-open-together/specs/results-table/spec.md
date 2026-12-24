# Spec Delta

## ADDED Requirements

### Requirement: Tick models
Each model in the results SHALL have a checkbox before its title, labelled `Select <title>`, in the table and in the card layout. Ticked models SHALL stay ticked when the curator changes page or searches again, until the page is closed or reloaded.

#### Scenario: Models from two searches
- **WHEN** the curator ticks a model, searches for something else and ticks another
- **THEN** both models are selected

## MODIFIED Requirements

### Requirement: Results table columns
On viewports at or above the medium breakpoint, the system SHALL show the results as a table with these column headers, in order: `Title`, `Saved`, `State`, `Date Modified`, `Contributors`, and a final unlabelled column holding each row's Actions control. The header row SHALL stay pinned below the Filtered By bar and the results bar while the rows scroll. The table SHALL offer no column sorting.

#### Scenario: Header labels
- **WHEN** a search returns models on a desktop-width screen
- **THEN** the header reads `Title`, `Saved`, `State`, `Date Modified`, `Contributors`, followed by an empty header cell

#### Scenario: Sticky header
- **WHEN** the curator scrolls down the results
- **THEN** the column headers remain visible beneath the two bars and do not overlap the first visible row
