# Agent Tool-Call Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve Archify's canonical AI tool-call workflow so the diagram explains how an agent reviews tool results and chooses whether to continue or answer.

**Architecture:** Keep this as an example-led change: update the canonical Workflow JSON, add focused semantic tests, and regenerate its checked-in HTML and gallery outputs. Separate the response phase from route/execute/review. Do not change the renderer, schemas, general prompts, or feature boundaries.

**Tech Stack:** Node.js, Archify Workflow schema v2, Node test runner, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-10-agent-tool-flow-design.md`

## Global Constraints

- Keep the flow generic; do not claim it represents every agent runtime.
- Return provider results to an agent review step before a final response.
- Show both the continue-working and answer-user outcomes.
- Preserve the existing approval/denial and trace-recording concepts.
- Do not change renderer behavior, schemas, or feature boundaries.
- Find or establish the required related-issue scope agreement before implementation.

## Review Focus

- A sufficient tool result reaches the final reply only after agent review; assert the rendered workflow has no direct provider-to-final edge.
- An insufficient result returns to planning for another action; assert the decision branch reaches the planner.
- The result-review and decision nodes explain their roles; assert both carry non-empty explanations.
- Approval denial remains a blocked/retry path; assert those existing relationships remain.
- Trace recording remains present and separate from the main user path; assert its existing node and edges remain without adding it to `mainPath`.

---

### Task 1: Updating the canonical agent tool-call workflow

**Files:**
- Create: `test/agent-tool-call-example.test.mjs`
- Modify: `archify/examples/agent-tool-call.workflow.json`
- Regenerate: `examples/workflow-agent-tool-call-rendered.html`
- Regenerate: Gallery outputs with `scripts/build-gallery.mjs` (including the workflow artifact, source copy, manifest, and `docs/gallery.html`)

**Interfaces:**
- Consumes: `compileWorkflow` from `archify/renderers/workflow/workflow-compiler.mjs`.
- Produces: the existing Workflow v2 example contract; no runtime API changes.

- [x] **Step 1: Confirm repository scope agreement**

Check for related issues and open PRs in `miketeacher-ai/archify`. Proceed only when the intended problem and scope have the required issue and explicit maintainer agreement. If that is missing, stop and ask the user for the issue or authorization to create one.

Scope note: the fork has Issues disabled and no overlapping PR was found. The related upstream discussion is [tt-a1i/archify#312](https://github.com/tt-a1i/archify/issues/312); the user approved this narrower example-only scope. Confirm whether the fork requires a separate tracking record before opening a PR.

- [x] **Step 2: Add a failing semantic test**

Create `test/agent-tool-call-example.test.mjs`. Load the canonical workflow, compile it with `compileWorkflow`, and assert:

  - `external` returns to the new `result-review` node, not directly to `final`.
  - `result-review` reaches the new `answer-ready` decision node.
  - `answer-ready` branches to `final` and back to `planner`.
  - Both new nodes have non-empty `explanation` text.
  - The approval-denial/retry edges and trace-recording edges remain, and trace nodes stay outside `mainPath`.

Run: `pnpm run test:focus test/agent-tool-call-example.test.mjs`
Expected: FAIL because the canonical example does not yet contain the review and continuation flow.

- [x] **Step 3: Update the canonical workflow**

In `archify/examples/agent-tool-call.workflow.json`, add `result-review` (label `Review Tool Result`) and `answer-ready` (label `Enough to answer?`, decision icon). Give each a concise explanation. Replace the `external` to `final` edge with `external` to `result-review`, `result-review` to `answer-ready`, and branches from `answer-ready` to `final` (yes) and `planner` (needs more work). Update `mainPath` and the affected phase/group spans, with a separate response phase for the final reply. Keep approval, blocked/retry, and trace relationships. Use the existing Workflow v2 schema and make only layout adjustments needed for a readable loop.

- [x] **Step 4: Run the focused semantic test**

Run: `pnpm run test:focus test/agent-tool-call-example.test.mjs`
Expected: PASS with all workflow semantics preserved.

- [x] **Step 5: Regenerate checked-in example and gallery outputs**

Run: `pnpm --dir archify run render:examples`
Expected: the canonical workflow HTML under `examples/` matches its JSON source.

Then run: `node scripts/build-gallery.mjs docs`
Expected: the gallery artifact, source copy, manifest, and page are regenerated from the canonical example.

- [x] **Step 6: Verify generation and affected tests**

Run: `pnpm run test:generated`
Expected: PASS, including the workflow golden render.

Run: `pnpm run test:changed`
Expected: the selected affected local checks pass.

- [x] **Step 7: Review the delivered diagram**

Inspect `examples/workflow-agent-tool-call-rendered.html` and `docs/gallery/artifacts/agent-tool-call.workflow.html` in the browser. Confirm the result returns to the agent, both decision outcomes are readable, and no route or label obscures the main flow. Note any viewport-specific readability limits.
