import React, { useState, useEffect, useCallback } from 'react';
import { Play, Zap } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import { runBenchmarkSuite } from '../utils/workbook.js';

const BENCH_SIZES = [1000, 5000, 10000, 25000, 50000];

export default function PerformanceBenchmark({ navigate }) {
  const [results, setResults] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(1); // 5k cells default
  const [running, setRunning] = useState(false);

  const executeBenchmarks = useCallback(() => {
    setRunning(true);
    // Run asynchronously on next frame so UI updates cleanly
    requestAnimationFrame(() => {
      const suite = runBenchmarkSuite(BENCH_SIZES);
      setResults(suite);
      setRunning(false);
    });
  }, []);

  useEffect(() => {
    executeBenchmarks();
  }, [executeBenchmarks]);

  const active = results[selectedIdx] || {
    cellCount: 5000,
    totalFormulas: 4498,
    affectedFormulas: 3,
    incrementalMs: 0.05,
    fullMs: 4.5,
    speedup: 90,
    skippedPct: 99.9,
  };

  const maxMs = Math.max(10, ...results.map((r) => r.fullMs * 1.15));
  const chartBottom = 210;
  const chartTop = 30;
  const chartHeight = chartBottom - chartTop;

  const xPositions = [100, 230, 360, 490, 620];

  return (
    <AppShell
      currentRoute="/benchmark"
      navigate={navigate}
      title="Performance Benchmark"
      headerRight={
        <button
          type="button"
          onClick={executeBenchmarks}
          disabled={running}
          className="shrink-0 inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-indigo-accent disabled:opacity-60 transition-colors duration-state-change"
        >
          <Play className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{running ? 'Running...' : 'Run Benchmark'}</span>
        </button>
      }
    >
      <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-lg">
        {/* Workbook Size Selector */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-surface-container border border-outline rounded-lg px-gutter-md py-gutter-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            Inspect Measured Workbook Size:
          </span>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {BENCH_SIZES.map((size, idx) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-gutter-sm py-gutter-xs rounded font-mono text-mono-sm transition-colors duration-state-change ${
                  selectedIdx === idx
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant border border-outline hover:text-on-surface'
                }`}
              >
                {(size / 1000).toFixed(0)}k cells
              </button>
            ))}
          </div>
        </div>

        {/* Comparison Cards */}
        <section
          aria-label="Recalculation Comparison"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md"
        >
          <article className="bg-surface-container border border-success rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">
                Incremental Recalculation
              </h2>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                FinGraph DAG
              </span>
            </header>
            <p className="font-mono text-headline-lg text-success tabular-nums">
              {active.incrementalMs.toFixed(2)} ms
            </p>
            <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {active.affectedFormulas} affected formulas evaluated
            </p>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">
                Full Sheet Recalculation
              </h2>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm">
                Brute Force
              </span>
            </header>
            <p className="font-mono text-headline-lg text-on-surface tabular-nums">
              {active.fullMs.toFixed(2)} ms
            </p>
            <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {active.totalFormulas.toLocaleString('en-US')} total formulas evaluated
            </p>
          </article>

          <article className="bg-surface-container border border-indigo-accent rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">Measured Speedup</h2>
              <Zap className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <p className="font-mono text-headline-lg text-accent-text tabular-nums">
              {active.speedup.toFixed(1)}x
            </p>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {active.skippedPct.toFixed(1)}% formula evaluations skipped
            </p>
          </article>
        </section>

        {/* Performance Scaling Chart */}
        <section
          aria-label="Execution Time Scaling Chart"
          className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-on-surface text-balance">
                Execution Time by Workbook Size (ms)
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Lower is faster · Live measurements across single-cell assumption edits
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-success" aria-hidden="true" />
                <span>Incremental (DAG)</span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-accent" aria-hidden="true" />
                <span>Full Recalculation</span>
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 720 250"
            className="w-full h-auto"
            role="img"
            aria-label="Execution time comparison bar chart"
          >
            {[0, 0.33, 0.66, 1].map((frac, idx) => {
              const val = maxMs * frac;
              const y = chartBottom - frac * chartHeight;
              return (
                <g key={idx}>
                  <line
                    x1="64"
                    y1={y}
                    x2="690"
                    y2={y}
                    stroke={idx === 0 ? '#334155' : '#1E293B'}
                    strokeWidth="1"
                  />
                  <text
                    x="54"
                    y={y + 4}
                    fill="#94A3B8"
                    fontFamily="JetBrains Mono"
                    fontSize="11"
                    textAnchor="end"
                  >
                    {val.toFixed(0)}ms
                  </text>
                </g>
              );
            })}

            {results.map((r, i) => {
              const x = xPositions[i];
              const incH = Math.max(4, (r.incrementalMs / maxMs) * chartHeight);
              const fullH = Math.max(6, (r.fullMs / maxMs) * chartHeight);
              return (
                <g
                  key={r.cellCount}
                  className="cursor-pointer"
                  onClick={() => setSelectedIdx(i)}
                >
                  <rect
                    x={x}
                    y={chartBottom - incH}
                    width="28"
                    height={incH}
                    rx="2"
                    fill="#10B981"
                  />
                  <rect
                    x={x + 34}
                    y={chartBottom - fullH}
                    width="28"
                    height={fullH}
                    rx="2"
                    fill="#6366F1"
                    stroke={selectedIdx === i ? '#F1F5F9' : 'none'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={x + 31}
                    y="232"
                    fill={selectedIdx === i ? '#F1F5F9' : '#94A3B8'}
                    fontFamily="JetBrains Mono"
                    fontSize="11"
                    textAnchor="middle"
                  >
                    {(BENCH_SIZES[i] / 1000).toFixed(0)}k cells
                  </text>
                </g>
              );
            })}
          </svg>
        </section>
      </div>
    </AppShell>
  );
}
