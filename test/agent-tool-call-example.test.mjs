import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

import { compileWorkflow } from '../archify/renderers/workflow/workflow-compiler.mjs';

const workflow = JSON.parse(fs.readFileSync(
  new URL('../archify/examples/agent-tool-call.workflow.json', import.meta.url),
  'utf8',
));

test('agent tool-call example returns results to the agent before answering', () => {
  const result = compileWorkflow({ workflow, qualityProfile: 'showcase' });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));

  const edges = result.receipt.edges;
  const edgePairs = new Set(edges.map(({ from, to }) => `${from}->${to}`));
  assert.ok(edgePairs.has('external->result-review'));
  assert.ok(edgePairs.has('result-review->answer-ready'));
  assert.ok(edgePairs.has('answer-ready->final'));
  assert.ok(edgePairs.has('answer-ready->planner'));
  assert.ok(!edgePairs.has('external->final'));

  const nodes = new Map(workflow.nodes.map(node => [node.id, node]));
  assert.ok(nodes.get('result-review')?.explanation?.trim());
  assert.ok(nodes.get('answer-ready')?.explanation?.trim());

  assert.ok(edgePairs.has('approval->blocked'));
  assert.ok(edgePairs.has('blocked->retry'));
  assert.ok(edgePairs.has('external->trace'));
  assert.ok(edgePairs.has('store->trace'));
  assert.ok(!workflow.mainPath.includes('store'));
  assert.ok(!workflow.mainPath.includes('trace'));

  const labelsByEdge = new Map(workflow.edges.map(({ from, to, label }) => [
    `${from}->${to}`,
    label,
  ]));
  assert.equal(labelsByEdge.get('answer-ready->final'), 'yes');
  assert.equal(labelsByEdge.get('answer-ready->planner'), 'needs more work');

  const finalReplyColumn = nodes.get('final').col;
  const executionPhase = workflow.phases.find(phase => phase.id === 'execution');
  const responsePhase = workflow.phases.find(phase => phase.id === 'respond');
  assert.ok(executionPhase.toCol < finalReplyColumn);
  assert.ok(responsePhase.fromCol <= finalReplyColumn);
  assert.ok(responsePhase.toCol >= finalReplyColumn);
});
