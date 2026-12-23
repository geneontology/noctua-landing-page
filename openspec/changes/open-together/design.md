# Design

## Context

The Multi GO-CAM Editor is a universal workbench. It reads the models to open from the `ids` parameter
of its address, separated by commas and without the `gomodel:` prefix.

## Decisions

- **The selection is its own slice.** It has to outlive a page of results and a search, and it is not
  part of the search criteria, so it is not in the page address.
- **The checkbox is in the title cell.** A column of its own made the table too wide to show Actions at
  1024 px.
- **`Open together` is a link**, like the other links to workbenches, so it can also be copied.
