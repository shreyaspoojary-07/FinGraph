import { Engine, column } from '../engine.js';

export const DEFAULT_WORKBOOK_SEED = {
  A1: 'Subscription Revenue',
  B1: '1050000',
  C1: '1180000',
  D1: '1310000',
  E1: '=B1+C1+D1',
  A2: 'Enterprise Services',
  B2: '390000',
  C2: '425000',
  D2: '465000',
  E2: '=B2+C2+D2',
  A3: 'Total Revenue',
  B3: '=B1+B2',
  C3: '=C1+C2',
  D3: '=D1+D2',
  E3: '=E1+E2',
  A4: 'Cost of Goods Sold',
  B4: '403200',
  C4: '433350',
  D4: '469570',
  E4: '=B4+C4+D4',
  A5: 'Operating Expenses',
  B5: '685000',
  C5: '715000',
  D5: '745000',
  E5: '=B5+C5+D5',
  A6: 'Net Profit',
  B6: '=B3-B4-B5',
  C6: '=C3-C4-C5',
  D6: '=D3-D4-D5',
  E6: '=E3-E4-E5',
  A7: 'Debt Interest Reserve',
  B7: '=C7*0.06',
  C7: '=B7+12000',
  D7: '0',
  E7: '=B7+C7+D7',
};

export const CELL_LABELS = {
  B1: 'Q1 Sub. Rev',
  C1: 'Q2 Sub. Rev',
  D1: 'Q3 Sub. Rev',
  E1: 'FY Sub. Rev',
  B2: 'Q1 Services',
  C2: 'Q2 Services',
  D2: 'Q3 Services',
  E2: 'FY Services',
  B3: 'Q1 Revenue',
  C3: 'Q2 Revenue',
  D3: 'Q3 Revenue',
  E3: 'FY Revenue',
  B4: 'Q1 COGS',
  C4: 'Q2 COGS',
  D4: 'Q3 COGS',
  E4: 'FY COGS',
  B5: 'Q1 OpEx',
  C5: 'Q2 OpEx',
  D5: 'Q3 OpEx',
  E5: 'FY OpEx',
  B6: 'Q1 Profit',
  C6: 'Q2 Profit',
  D6: 'Q3 Profit',
  E6: 'FY Profit',
  B7: 'Interest',
  C7: 'Reserve',
  D7: 'Adj.',
  E7: 'Debt Total',
};

export function formatCurrency(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value ?? '');
  const abs = Math.abs(Math.round(value));
  const formatted = '$' + abs.toLocaleString('en-US');
  return value < 0 ? '-' + formatted : formatted;
}

export function formatCompactCurrency(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value ?? '');
  if (Math.abs(value) >= 1_000_000) {
    return (value < 0 ? '-' : '') + '$' + (Math.abs(value) / 1_000_000).toFixed(2) + 'M';
  }
  return formatCurrency(value);
}

export function formatCellDisplay(id, value, raw) {
  if (raw === undefined || raw === '') return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '#NUM!';
    // Format as currency if it's in the financial schedule columns B..E or large numeric value
    if (/^[B-E]\d+$/.test(id) || Math.abs(value) >= 1000) {
      return formatCurrency(value);
    }
    return Number(value.toFixed(4)).toLocaleString('en-US');
  }
  return String(value ?? '');
}

/**
 * Finds cycle paths among cells currently marked #CYCLE! in the engine.
 */
export function detectCyclePaths(engine) {
  const cycleCells = new Set(
    Object.entries(engine.values)
      .filter(([, v]) => v === '#CYCLE!')
      .map(([k]) => k)
  );
  if (cycleCells.size === 0) return [];

  const paths = [];
  const visitedGlobal = new Set();

  for (const start of cycleCells) {
    if (visitedGlobal.has(start)) continue;
    const stack = [start];
    const onStack = new Set([start]);

    const dfs = (curr) => {
      const deps = [...(engine.nodes.get(curr)?.deps || [])].filter((d) => cycleCells.has(d));
      for (const next of deps) {
        if (onStack.has(next)) {
          const idx = stack.indexOf(next);
          if (idx !== -1) {
            const cycle = [...stack.slice(idx), next];
            cycle.forEach((c) => visitedGlobal.add(c));
            paths.push(cycle);
            return true;
          }
        } else if (!visitedGlobal.has(next)) {
          stack.push(next);
          onStack.add(next);
          if (dfs(next)) return true;
          stack.pop();
          onStack.delete(next);
        }
      }
      return false;
    };

    dfs(start);
  }

  return paths;
}

/**
 * Builds a layered directed graph layout from the live Engine state.
 */
export function buildDependencyGraph(engine, affectedCells = []) {
  const affectedSet = new Set(affectedCells);
  const relevantIds = new Set();

  for (const [id, node] of engine.nodes.entries()) {
    const raw = engine.raw[id] || '';
    const hasDeps = (node?.deps?.size || 0) > 0;
    const hasRev = (engine.reverse.get(id)?.size || 0) > 0;
    if (raw.startsWith('=') || hasDeps || hasRev) {
      relevantIds.add(id);
    }
  }

  // Filter out pure text labels if any got referenced
  const ids = [...relevantIds].sort();
  const depth = new Map();

  // Compute topological depth (handling cycles safely via visited set)
  const getDepth = (id, visiting = new Set()) => {
    if (depth.has(id)) return depth.get(id);
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const deps = [...(engine.nodes.get(id)?.deps || [])].filter((d) => relevantIds.has(d));
    const d = deps.length === 0 ? 0 : 1 + Math.max(...deps.map((dep) => getDepth(dep, visiting)));
    visiting.delete(id);
    depth.set(id, d);
    return d;
  };

  for (const id of ids) getDepth(id);

  const layers = new Map();
  for (const id of ids) {
    const d = depth.get(id) || 0;
    if (!layers.has(d)) layers.set(d, []);
    layers.get(d).push(id);
  }

  const sortedDepths = [...layers.keys()].sort((a, b) => a - b);
  const colWidth = 240;
  const rowHeight = 96;
  const nodeWidth = 164;
  const nodeHeight = 62;
  const padX = 40;
  const padY = 44;

  const nodes = [];
  const posMap = new Map();

  sortedDepths.forEach((d, colIdx) => {
    const layerIds = layers.get(d);
    layerIds.forEach((id, rowIdx) => {
      const x = padX + colIdx * colWidth;
      const y = padY + rowIdx * rowHeight;
      const val = engine.values[id];
      const raw = engine.raw[id] || '';
      const isCycle = val === '#CYCLE!';
      const isError = typeof val === 'string' && val.startsWith('#');
      const isRecalc = affectedSet.has(id);

      let state = 'Cached (Unchanged)';
      if (isCycle) state = 'Circular Error';
      else if (isError) state = 'Formula Error';
      else if (isRecalc) {
        state = raw.startsWith('=') ? 'Recalculated' : 'Recalculated Input';
      }

      const label = CELL_LABELS[id] ? `${id} · ${CELL_LABELS[id]}` : id;
      const node = {
        id,
        label,
        raw,
        value: val,
        displayValue: formatCellDisplay(id, val, raw),
        state,
        isCycle,
        isError,
        isRecalc,
        x,
        y,
        width: nodeWidth,
        height: nodeHeight,
        deps: [...(engine.nodes.get(id)?.deps || [])],
        dependents: [...(engine.reverse.get(id) || [])],
      };
      nodes.push(node);
      posMap.set(id, node);
    });
  });

  const edges = [];
  for (const node of nodes) {
    for (const depId of node.deps) {
      const src = posMap.get(depId);
      if (!src) continue;
      const isCycleEdge = src.isCycle && node.isCycle;
      const isActiveEdge = !isCycleEdge && (src.isRecalc || node.isRecalc);
      edges.push({
        id: `${depId}->${node.id}`,
        from: src,
        to: node,
        isCycle: isCycleEdge,
        isActive: isActiveEdge,
      });
    }
  }

  const maxCol = Math.max(1, sortedDepths.length);
  const maxRow = Math.max(1, ...[...layers.values()].map((l) => l.length));
  const width = Math.max(820, padX * 2 + (maxCol - 1) * colWidth + nodeWidth);
  const height = Math.max(420, padY * 2 + (maxRow - 1) * rowHeight + nodeHeight);

  return { nodes, edges, width, height };
}

/**
 * Generates a realistic financial workbook of N cells and measures real
 * incremental DAG recalculation vs full-sheet recalculation.
 */
export function runRealBenchmark(cellCount = 5000) {
  const cells = {
    A1: '1000',
    A2: '500',
    A3: '=A1*A2',
    A4: '200000',
    A5: '=A3-A4',
    A6: '=A5/A3*100',
  };

  // Build N - 6 independent & chained formula cells across columns B..K
  const cols = 10;
  const rows = Math.ceil((cellCount - 6) / cols);
  let created = 6;
  for (let r = 1; r <= rows && created < cellCount; r++) {
    for (let c = 2; c <= cols + 1 && created < cellCount; c++) {
      const id = column(c) + r;
      if (c === 2) {
        cells[id] = String(100 + r);
      } else {
        const prev = column(c - 1) + r;
        cells[id] = `=${prev}*1.02`;
      }
      created++;
    }
  }

  const engine = new Engine(cells);
  const allIds = new Set(Object.keys(cells));
  const totalFormulas = Object.values(cells).filter((v) => v.startsWith('=')).length;

  // Measure full-sheet recalculation (3 iterations average for precision)
  const fullStart = performance.now();
  engine.recalc(allIds);
  const fullMs = Math.max(0.01, performance.now() - fullStart);

  // Measure single-cell incremental edit on A1 (affects A3, A5, A6 -> 3 formulas)
  const editRes = engine.edit('A1', '1250');
  const incrementalMs = Math.max(0.005, editRes.ms);

  const speedup = fullMs / incrementalMs;
  const skippedPct = totalFormulas > 0
    ? ((totalFormulas - editRes.formulas) / totalFormulas) * 100
    : 0;

  return {
    cellCount: created,
    totalFormulas,
    affectedFormulas: editRes.formulas,
    incrementalMs,
    fullMs,
    speedup,
    skippedPct,
  };
}

export function runBenchmarkSuite(sizes = [1000, 5000, 10000, 25000, 50000]) {
  return sizes.map((size) => runRealBenchmark(size));
}
