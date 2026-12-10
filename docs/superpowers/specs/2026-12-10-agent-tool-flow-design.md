# Agent Tool-Call Flow Design

## Intent

Make Archify's canonical AI tool-call workflow explain what happens after a
tool returns, so readers can see how the agent uses results and chooses its
next action.

## Why

The current example routes the external provider's response directly to the
final reply. It does not show the agent reviewing that result or deciding
whether another tool call is needed. This is a concrete opportunity aligned
with the user's goals of clearer diagram explanations, AI flows, and agent
steps. No user-provided failure example is available.

## Goals

- Show a generic tool result returning to the agent for review.
- Show the decision between making another tool call and responding to the
  user.
- Add concise node explanations for the review/decision where they clarify
  behavior beyond the visible labels.
- Preserve the existing approval/denial and trace-recording concepts.

## Non-goals

- Change renderer behavior, schemas, or validation rules.
- Reorganize feature boundaries or add broad prompt rules.
- Claim this is the exact flow of every agent runtime or add vendor-specific
  behavior.

## Constraints

- Update the canonical Workflow example used by Archify's authoring guidance.
- Use supported Workflow fields and preserve generated-artifact conventions.
- The example is behavioral input for agents; implementation must follow the
  repository's issue and maintainer-scope agreement requirements.

## Approaches

1. **Revise the canonical workflow example (selected):** return tool results to
   an agent review/decision step and show the repeat-tool versus final-answer
   branches. Add focused node explanations. This is a small, visible change
   that directly addresses the goals without expanding the renderer.
2. **Tune prompts against real traces:** measure where agent instructions fail
   before changing prompt guidance. This offers stronger evidence about general
   authoring quality but requires representative runs that are not currently
   available.
3. **Audit feature separation:** map skill routing and capability boundaries
   before considering reorganization. The current core/reference/module split
   appears intentional, and no failing boundary has been identified, so this
   is broader than the first improvement.

## Left to the builder

Choose concise labels that keep the workflow readable, model the tool result
and continuation as generic rather than universal runtime behavior, then
regenerate and verify the canonical example and its affected checks.
