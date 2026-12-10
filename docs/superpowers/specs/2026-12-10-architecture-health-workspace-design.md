# Architecture Health Workspace Design

## Intent

Help developers understand a repository's architecture health and move from
one evidence-backed finding through task preparation and verification without
losing the architectural context. The first work is a usability integration of
existing Code Analysis capabilities, not a new analyzer or task system.

## Goals

- Keep the architecture map and selected health finding as stable context while
  users inspect rationale/source evidence, prepare the existing optimization
  task, and review the after-analysis comparison.
- Make the current step and a clear return path available when a narrow layout
  requires a detail view to cover the map.
- Associate the existing comparison result with the selected finding when it
  remains detectable; surface the comparator's not-detected result when it
  disappears.
- Preserve the map's legibility and the existing user-controlled task and
  verification behavior.

## Non-goals

- Add a second architecture analyzer or duplicate existing Code Analysis
  findings and task-generation capabilities.
- Build a visual customization system for diagram types or project forks.
  Customization is a connected follow-up, not part of this first scope.
- Make code changes, commits, or other repository mutations autonomously.
- Replace the existing architecture, workflow, sequence, dataflow, lifecycle,
  ERD, class, tree, timeline, or waterfall diagram experiences.
- Turn this into a general-purpose dashboard.

## Constraints and existing capabilities

- The Code Analysis module already analyzes dependencies, cycles, coupling,
  complexity, and boundaries; it supports evidence-backed optimization tasks
  and can align analysis with an authored architecture diagram. The workspace
  should build on those capabilities and their evidence rather than calculate
  parallel findings.
- The current overlay already provides map health rings, an overview, finding
  and source views, task preview/export, re-analysis, and verification. Today
  those controls are distributed across overview and finding/source panels;
  for example, verification is in the overview while task details also appear
  with the selected finding. The requested change connects these existing
  steps and must not reimplement their underlying behavior.
- Re-analysis already compares the current working tree with the retained
  previous run and reports comparability, new findings, findings no longer
  detected, and changed evidence. The workspace must not infer that a finding
  was fixed from disappearance alone; comparable analysis and passing project
  checks are required to support that conclusion.
- Findings must remain traceable to repository evidence. A finding that cannot
  be mapped to a diagram element should still be accessible in the health view,
  not silently dropped.
- Diagram types have different layout and authoring constraints. This first
  scope centers on the architecture-health experience and does not generalize
  visual controls across every type.
- The user selected architecture health as the first optimization target and
  chose to combine the map-first and unified-workspace directions.

## Approaches considered

1. **Map-first health overlay (A):** Keep the architecture diagram central and
   layer health signals and source evidence onto it. This is the shortest path
   from structure to evidence and builds on existing diagram and analysis
   surfaces, but offers less continuity through task creation and verification.
2. **Guided improvement flow (B):** Lead users through analysis, finding
   selection, task creation, changes, and verification as explicit steps. This
   makes the process repeatable, but adds interaction and separates the user
   from the architecture context.
3. **Map-first unified workspace (A + C, selected):** Keep the map as the
   anchor, with health evidence and the selected finding's improvement task
   and before/after validation available in the same workspace. This supports
   the full understand-to-improve journey while avoiding a separate wizard.
   Its main risk is crowding the map or coupling too many surfaces; progressive
   disclosure should keep detail out of the default map view.

## Design

The user starts from the analyzed architecture map and selects a health
finding. The workspace keeps that finding identifiable as the user moves
between its rationale/source evidence and the existing task preview/export.
The task is the current Code Analysis Markdown or JSON brief, containing
captured evidence, suggested directions distinguished from facts, files to
read/change, acceptance criteria, and verification guidance. The user remains
in control of whether and how to hand that brief to a coding agent; creating
it does not edit the repository or create an issue.

Re-analysis uses the current working tree and the existing run artifacts; the
previous run is retained for comparison. The existing comparator reports new
and no-longer-detected findings, changed evidence, and whether the runs are
comparable. The user can reach re-analysis and verification from this same
finding-centered workspace without losing the map/finding context. After
re-analysis, preserve the selection if the finding remains. If it is no longer
detected, show that status from the existing comparison; do not guess that a
new finding is its replacement. A finding that is no longer detected must not
by itself be presented as fixed: the comparison must be comparable and project
checks must pass to support that conclusion.

Conceptually:

```text
Architecture map + health signals
             |
       select a finding
             v
Finding + rationale + source evidence
             |
      create scoped task
             v
       user-led change
             |
      re-analyze / compare
```

The map remains the visual anchor; task and evidence details should be
progressively revealed rather than permanently crowding it. Findings need a
usable path from the health view even when no diagram element can represent
them. Keep the existing Code Analysis data model, task endpoint, comparison
semantics, and user-initiated actions. The design does not prescribe a
particular panel placement or navigation pattern; those should follow existing
product patterns.

## Decisions and open implementation choices

- **Chosen:** Combine A and C into a map-first unified architecture-health
  workspace.
- **Chosen:** Design architecture health first.
- **Chosen:** Focus the implementation on connecting existing map, finding,
  task, and verification views, rather than recreating the capabilities.
- **Chosen:** Defer cross-diagram and project-fork visual customization to a
  connected follow-up.
- **Builder discretion:** Reuse the current Code Analysis finding and task
  structures; choose the smallest UI integration that preserves their existing
  behavior.
- **Builder discretion:** Use the existing working-tree re-analysis and
  comparison behavior, including its comparability and finding-status
  semantics; do not add a separate snapshot or finding-remapping system.
- **Builder discretion:** Select the panel, navigation, responsive layout, and
  comparison presentation that best fit existing product patterns.

## Success criteria

- A user can move from a repository-backed health finding through source
  evidence, existing task preparation, re-analysis, and verification while
  retaining the selected finding and a clear map return path.
- After re-analysis, the selected finding remains identifiable when present;
  when absent, its existing comparison status is visible without being
  misrepresented as proof of a fix or replaced by an inferred match.
- The default architecture view remains legible; findings that do not map
  directly to a diagram element remain reachable.
