import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Engine } from '../src/engine.js';
import {
  DEFAULT_WORKBOOK_SEED,
  detectCyclePaths,
  buildDependencyGraph,
  runRealBenchmark,
} from '../src/utils/workbook.js';

test('default FY26 workbook evaluates totals and detects B7-C7 cycle', () => {
  const e = new Engine(DEFAULT_WORKBOOK_SEED);
  assert.equal(e.values.E3, 4820000);
  assert.equal(e.values.E6, 1368880);
  assert.equal(e.values.B7, '#CYCLE!');
  assert.equal(e.values.C7, '#CYCLE!');

  const cycles = detectCyclePaths(e);
  assert.equal(cycles.length, 1);
  assert.ok(cycles[0].includes('B7') && cycles[0].includes('C7'));

  // Breaking the cycle restores numeric evaluation
  e.edit('B7', '12000');
  assert.equal(e.values.B7, 12000);
  assert.equal(e.values.C7, 24000);
  assert.equal(e.values.E7, 36000);
  assert.equal(detectCyclePaths(e).length, 0);
});

test('buildDependencyGraph produces nodes and edges from live engine', () => {
  const e = new Engine(DEFAULT_WORKBOOK_SEED);
  const graph = buildDependencyGraph(e, ['D3', 'D6']);
  assert.ok(graph.nodes.length >= 10);
  assert.ok(graph.edges.length >= 10);
  const d6 = graph.nodes.find((n) => n.id === 'D6');
  assert.ok(d6);
  assert.equal(d6.isRecalc, true);
  assert.equal(d6.value, 560430);
});

test('runRealBenchmark measures incremental vs full recalculation', () => {
  const res = runRealBenchmark(1000);
  assert.equal(res.cellCount, 1000);
  assert.equal(res.affectedFormulas, 3);
  assert.ok(res.totalFormulas > 800);
  assert.ok(res.incrementalMs > 0);
  assert.ok(res.fullMs > 0);
  assert.ok(res.skippedPct > 99);
});
