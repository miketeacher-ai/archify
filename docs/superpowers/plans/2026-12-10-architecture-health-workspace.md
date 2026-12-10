# Architecture Health Workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect the existing architecture map, selected finding, task, and verification views so users can follow one health finding through re-analysis without losing context.

**Architecture:** Keep the existing Code Analysis analyzer, task endpoint, comparison model, and verification receipt. Extend the inlined browser workbench to expose task and verification controls alongside a selected finding, show the finding-specific comparison result, and recover the old finding context when it is no longer present after re-analysis.

**Tech Stack:** Node.js 18+, inlined browser JavaScript and CSS, English/Chinese UI strings, Node `test` and Chrome DevTools Protocol browser tests.

**Spec:** `docs/superpowers/specs/2026-12-10-architecture-health-workspace-design.md`

## Global Constraints

- Reuse existing Code Analysis findings, task generation, working-tree re-analysis, comparison, and verification behavior; do not add a parallel analyzer or task system.
- Keep findings traceable to repository evidence, and keep unmapped findings reachable.
- A finding disappearing is not proof of a fix; preserve comparator comparability and project-check caveats.
- Creating or exporting a task must not edit the repository or create an issue.
- Keep the architecture map legible; reveal evidence and task details progressively.
- Cross-diagram and project-fork visual customization is a follow-up, not part of this plan.

## Review Focus

- A finding remains detected but its evidence changes: show the changed-evidence result, not a clean/fixed state. Test in Task 2.
- A finding is no longer detected in a comparable run: retain its identity and caveat that disappearance alone does not prove a fix. Test in Task 2.
- A finding disappears in a non-comparable run: mark the outcome as limited, not positive. Test in Task 2.
- A first or offline analysis has no usable verification context: explain the limitation without offering a false success path. Test in Task 1.
- At narrow widths and in Chinese, the connected workflow remains reachable without horizontal page overflow. Test in Task 1.

---

### Task 1: Connect task and verification controls to the selected finding

**Files:**
- Modify: `archify/modules/code-analysis/overlay/client/overlay.js`
- Modify: `archify/modules/code-analysis/overlay/client/overlay.css`
- Modify: `archify/modules/code-analysis/overlay/i18n.mjs`
- Test: `test/code-analysis-task-browser.test.mjs`
- Test: `test/code-analysis-workbench-browser.test.mjs`

**Interfaces:**
- Consumes: `data.verification`, the selected finding already passed to `showFinding(id, parent, atlasReturn)`, and the existing `window.__archifyWireVerification(host, context, tr)` and `window.__archifyReanalyze(reading)` browser functions.
- Produces: a `.finding-workflow` section in `#bauify-detail` that exposes the existing task preview/export and verification form. Re-analysis continues to use the existing global `#analysis-refresh` action, which captures the current reading.

- [x] **Step 1: Add failing browser assertions for the finding workflow**

Extend the `AI task reader: evidence first, live validation, clipboard fallback, downloads and offline snapshots` test in `test/code-analysis-task-browser.test.mjs`. Open a finding and assert that `#bauify-detail` contains `.ai-task` and `.verify-change`, while the existing `#analysis-refresh` remains available. After a task JSON exists, submit it from the finding view and assert that `.verify-preview` is populated there. In the static/offline workbench test, assert that the verification section explains how to obtain a comparison and does not present a live verification form. Extend the prepared workbench browser test to check the workflow's narrow-width layout in English and Chinese.

- [x] **Step 2: Run the focused browser test and confirm the new assertion fails**

Run: `pnpm run test:browser -- test\code-analysis-task-browser.test.mjs test\code-analysis-workbench-browser.test.mjs`
Expected: FAIL because the finding detail does not yet expose the verification workflow.

- [x] **Step 3: Render and wire the existing workflow in the finding detail**

In `overlay/client/overlay.js`, reuse `verificationHtml()` in `showFinding()` and call `window.__archifyWireVerification(detail, data.verification, tr)` after rendering. Keep the overview's existing verification controls and global `#analysis-refresh` action intact; do not add a second re-analysis button.

- [x] **Step 4: Style and localize the connected section**

Add focused styles in `overlay/client/overlay.css` so the task and verification controls are legible in the detail panel and fit at the existing 390px browser-test viewport. Add English and Chinese entries in `overlay/i18n.mjs` for any new user-visible strings.

- [x] **Step 5: Run the focused browser test**

Run: `pnpm run test:browser -- test\code-analysis-task-browser.test.mjs test\code-analysis-workbench-browser.test.mjs`
Expected: PASS, including task verification from the finding view, the existing global re-analysis action, both supported locales, and no horizontal page overflow at narrow width.

- [x] **Step 6: Commit Task 1**

```bash
git add archify/modules/code-analysis/overlay/client/overlay.js archify/modules/code-analysis/overlay/client/overlay.css archify/modules/code-analysis/overlay/i18n.mjs test/code-analysis-task-browser.test.mjs test/code-analysis-workbench-browser.test.mjs
git commit -m "feat: connect architecture health workflow" -m "Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"
```

### Task 2: Keep and report the selected finding across re-analysis

**Files:**
- Modify: `archify/modules/code-analysis/overlay/client/overlay.js`
- Modify: `archify/modules/code-analysis/overlay/client/overlay.css`
- Modify: `archify/modules/code-analysis/overlay/i18n.mjs`
- Test: `test/code-analysis-task-browser.test.mjs`
- Test: `test/code-analysis-workbench-browser.test.mjs`

**Interfaces:**
- Consumes: the saved reading object passed through `window.__archifyReanalyze(reading)` and the existing `data.overview.review.comparison` fields (`comparable`, `new`, `notDetected`, `evidenceChanged`, and `unchanged`).
- Produces: `captureReading(active)` includes an optional selected-finding snapshot `{ id, title, code, severity, where }`; `findingComparisonHtml(findingId)` renders the current finding's comparator outcome; and `missingFindingComparisonHtml(savedFinding)` renders the prior finding's outcome when it is absent from the new run.

- [x] **Step 1: Add failing browser cases for selected-finding outcomes**

Extend the live task browser test to re-analyze while a finding is selected. Cover a finding that remains with changed evidence and a finding no longer detected in a comparable run. In the workbench browser test, set `comparable: false` with the selected ID in `notDetected`, restore the prior reading, and assert that the result is marked limited. Assert that the selected finding remains identifiable, a missing finding is not silently replaced by a different one, and no state claims that disappearance alone proves a fix.

- [x] **Step 2: Run the focused browser test and confirm the new assertions fail**

Run: `pnpm run test:browser -- test\code-analysis-task-browser.test.mjs test\code-analysis-workbench-browser.test.mjs`
Expected: FAIL because the finding detail does not show its comparison result and a missing selection falls back to the overview without the prior finding context.

- [x] **Step 3: Render the comparison result for a finding that remains**

Implement `findingComparisonHtml(findingId)` in `overlay/client/overlay.js`, returning a `.finding-comparison-outcome` section that uses only the existing comparison arrays and `comparable` value. Distinguish unchanged, changed-evidence, new, and no-longer-detected outcomes. When comparison is unavailable or not comparable, state that explicitly and do not use positive styling or fixed/resolved wording.

- [x] **Step 4: Preserve the prior finding label when it disappears**

In `captureReading(active)`, include `{ id, title, code, severity, where }` for a selected finding. In `window.__archifyRestoreReading(saved)`, when that finding is absent from the new payload, use `missingFindingComparisonHtml(saved.selectedFinding)` to render a `.missing-finding-outcome` section in the overview instead of silently dropping the selection. Show the prior finding identity and the comparator's not-detected or limited-comparison status; do not infer a replacement.

- [x] **Step 5: Add localized copy and comparison styling**

Add English and Chinese strings for the selected-finding outcomes in
`archify/modules/code-analysis/overlay/i18n.mjs` only if they are not already
present; style the outcome section in
`archify/modules/code-analysis/overlay/client/overlay.css` without weakening
existing comparison caveats.

- [x] **Step 6: Run browser and changed-file tests**

Run: `pnpm run test:browser -- test\code-analysis-task-browser.test.mjs test\code-analysis-workbench-browser.test.mjs`
Focused browser suite: PASS for retained, disappeared, and non-comparable findings.

Run: `pnpm run test:changed`
`test:changed` requested broader verification. `test:full` was attempted and stopped in the Code Analysis suite because Cargo/rustc 1.71+ and locked helper dependencies are unavailable in this environment.

- [x] **Step 7: Commit Task 2**

```bash
git add archify/modules/code-analysis/overlay/client/overlay.js archify/modules/code-analysis/overlay/client/overlay.css archify/modules/code-analysis/overlay/i18n.mjs test/code-analysis-task-browser.test.mjs test/code-analysis-workbench-browser.test.mjs
git commit -m "feat: retain finding context after analysis" -m "Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"
```
