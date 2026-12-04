import React, { useRef, useState } from 'react';
import {
  GitFork,
  ArrowRight,
  Network,
  Table2,
  Zap,
  GitBranch,
  AlertTriangle,
} from 'lucide-react';
import { Engine } from '../engine.js';
import { formatCurrency } from '../utils/workbook.js';

const PREVIEW_SEED = {
  A1: 'Active Enterprise Accounts',
  B1: '1650',
  A2: 'Monthly ARPU ($)',
  B2: '240',
  A3: 'Monthly Recurring Revenue',
  B3: '=B1*B2',
  A4: 'Annualized Run Rate (ARR)',
  B4: '=B3*12',
  A5: 'Fixed Platform Overhead',
  B5: '1420000',
  A6: 'Projected EBITDA',
  B6: '=B4-B5',
};

export default function LandingPage({ navigate }) {
  const previewEngineRef = useRef(new Engine(PREVIEW_SEED));
  const [accounts, setAccounts] = useState('1650');
  const [arpu, setArpu] = useState('240');
  const [activeCell, setActiveCell] = useState('B2');
  const [recalcMs, setRecalcMs] = useState(0.42);
  const [recalcFormulas, setRecalcFormulas] = useState(3);
  const [, setTick] = useState(0);

  const e = previewEngineRef.current;

  const handleEdit = (cellId, val) => {
    if (cellId === 'B1') setAccounts(val);
    if (cellId === 'B2') setArpu(val);
    setActiveCell(cellId);
    const res = e.edit(cellId, val === '' ? '0' : val);
    setRecalcMs(res.ms);
    setRecalcFormulas(res.formulas);
    setTick((t) => t + 1);
  };

  const handleBoostArpu = () => {
    const next = Math.round((parseFloat(arpu) || 240) * 1.1);
    handleEdit('B2', String(next));
  };

  const handleReset = () => {
    previewEngineRef.current = new Engine(PREVIEW_SEED);
    setAccounts('1650');
    setArpu('240');
    setActiveCell('B2');
    setRecalcMs(0.35);
    setRecalcFormulas(3);
    setTick((t) => t + 1);
  };

  const formulaBarText =
    activeCell === 'B1'
      ? `${(parseFloat(accounts) || 0).toLocaleString('en-US')} (Active Enterprise Accounts)`
      : `$${(parseFloat(arpu) || 0).toFixed(2)} (Monthly ARPU)`;

  return (
    <div className="bg-surface text-on-surface font-body antialiased min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-accent rounded"
          >
            <span className="w-8 h-8 rounded bg-primary flex items-center justify-center text-on-primary">
              <GitFork className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg text-on-surface tracking-tight">
              FinGraph
            </span>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
            <a
              href="#preview"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              Spreadsheet Engine
            </a>
            <a
              href="#features"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              Architecture
            </a>
            <button
              type="button"
              onClick={() => navigate('/benchmark')}
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              Benchmarks
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('/workspace')}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline font-label text-label-md hover:bg-surface-container-highest transition-colors duration-state-change"
            >
              <span>Open Workspace</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/workspace')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-indigo-accent transition-colors duration-state-change"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg pt-gutter-xl pb-gutter-xl md:pt-section md:pb-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-sm py-gutter-xs rounded-full bg-surface-container border border-outline">
                <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-surface-variant">
                  DAG Dependency Engine v2.4
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                Change One Cell. Recalculate Only What Matters.
              </h1>

              <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
                Built for corporate finance teams and FP&amp;A analysts. FinGraph traces every
                formula dependency in a live directed graph—eliminating full-sheet lag and catching
                circular references before they reach the board deck.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md">
                <button
                  type="button"
                  onClick={() => navigate('/workspace')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-indigo-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-accent transition-colors duration-state-change"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dependency-graph')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-surface-container text-on-surface border border-outline font-label text-label-lg hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-accent transition-colors duration-state-change"
                >
                  <Network className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
                  <span>Explore Dependency Graph</span>
                </button>
              </div>

              <dl className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-outline-variant">
                <div>
                  <dt className="font-label text-label-sm text-on-surface-variant">Avg. Recalc</dt>
                  <dd className="font-mono text-title-md text-success tabular-nums">
                    {Math.max(0.01, recalcMs).toFixed(2)} ms
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-on-surface-variant">Engine Mode</dt>
                  <dd className="font-mono text-title-md text-on-surface tabular-nums">
                    Incremental
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-on-surface-variant">
                    Cycle Detection
                  </dt>
                  <dd className="font-mono text-title-md text-accent-text tabular-nums">
                    O(V + E)
                  </dd>
                </div>
              </dl>
            </div>

            {/* Interactive Spreadsheet Preview */}
            <div id="preview" className="lg:col-span-7">
              <div className="bg-surface-container border border-outline rounded-xl overflow-hidden shadow-lg">
                {/* Window Header */}
                <div className="px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <Table2 className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
                    <span className="font-mono text-mono-sm text-on-surface">
                      Q4_FY26_Unit_Economics.fg
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success font-mono text-mono-sm tabular-nums">
                      <Zap className="w-3 h-3 text-success" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {recalcFormulas} cells recalculated · {recalcMs.toFixed(2)} ms
                      </span>
                    </span>
                  </div>
                </div>

                {/* Formula Bar */}
                <div className="px-gutter-md py-gutter-sm bg-surface-container border-b border-outline-variant flex items-center gap-gutter-sm">
                  <span className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline font-mono text-mono-sm text-accent-text">
                    {activeCell}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">fx</span>
                  <span className="font-mono text-mono-sm text-on-surface truncate">
                    {formulaBarText}
                  </span>
                </div>

                {/* Interactive Mini Grid */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-surface-container-low border-b border-outline">
                        <th className="w-10 px-gutter-sm py-gutter-xs border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-center">
                          #
                        </th>
                        <th className="px-gutter-md py-gutter-xs border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant">
                          A · Metric
                        </th>
                        <th className="px-gutter-md py-gutter-xs border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-right">
                          B · Value
                        </th>
                        <th className="px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface-variant">
                          C · Formula / Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      <tr>
                        <td className="px-gutter-sm py-gutter-sm border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-center bg-surface-container-low">
                          1
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-body text-body-sm text-on-surface-variant">
                          Active Enterprise Accounts
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant text-right">
                          <input
                            type="number"
                            value={accounts}
                            min="100"
                            max="10000"
                            step="50"
                            aria-label="Active Enterprise Accounts"
                            onFocus={() => setActiveCell('B1')}
                            onChange={(ev) => handleEdit('B1', ev.target.value)}
                            className="w-28 text-right bg-surface-container-high border border-indigo-accent rounded px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-indigo-accent"
                          />
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                          Input assumption
                        </td>
                      </tr>
                      <tr>
                        <td className="px-gutter-sm py-gutter-sm border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-center bg-surface-container-low">
                          2
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-body text-body-sm text-on-surface-variant">
                          Monthly ARPU ($)
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant text-right">
                          <input
                            type="number"
                            value={arpu}
                            min="50"
                            max="2000"
                            step="10"
                            aria-label="Monthly ARPU"
                            onFocus={() => setActiveCell('B2')}
                            onChange={(ev) => handleEdit('B2', ev.target.value)}
                            className="w-28 text-right bg-surface-container-high border border-indigo-accent rounded px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-indigo-accent"
                          />
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                          Input assumption
                        </td>
                      </tr>
                      <tr className="bg-success-container/25 transition-colors duration-state-change">
                        <td className="px-gutter-sm py-gutter-sm border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-center bg-surface-container-low">
                          3
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-body text-body-sm text-on-surface font-medium">
                          Monthly Recurring Revenue
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-mono text-mono-md text-success text-right tabular-nums">
                          {formatCurrency(e.values.B3)}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-success-container">
                          =B1*B2
                        </td>
                      </tr>
                      <tr className="bg-success-container/25 transition-colors duration-state-change">
                        <td className="px-gutter-sm py-gutter-sm border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-center bg-surface-container-low">
                          4
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-body text-body-sm text-on-surface font-medium">
                          Annualized Run Rate (ARR)
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-mono text-mono-md text-success text-right tabular-nums">
                          {formatCurrency(e.values.B4)}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-success-container">
                          =B3*12
                        </td>
                      </tr>
                      <tr>
                        <td className="px-gutter-sm py-gutter-sm border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-center bg-surface-container-low">
                          5
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-body text-body-sm text-on-surface-variant">
                          Fixed Platform Overhead
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-mono text-mono-sm text-on-surface text-right tabular-nums">
                          {formatCurrency(e.values.B5)}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                          Skipped (unchanged)
                        </td>
                      </tr>
                      <tr className="bg-success-container/25 transition-colors duration-state-change">
                        <td className="px-gutter-sm py-gutter-sm border-r border-outline-variant font-mono text-mono-sm text-on-surface-variant text-center bg-surface-container-low">
                          6
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-body text-body-sm text-on-surface font-medium">
                          Projected EBITDA
                        </td>
                        <td className="px-gutter-md py-gutter-sm border-r border-outline-variant font-mono text-mono-md text-success text-right tabular-nums">
                          {formatCurrency(e.values.B6)}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-success-container">
                          =B4-B5
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Interactive Quick Controls */}
                <div className="px-gutter-md py-gutter-sm bg-surface-container-low border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Edit B1 or B2 above to watch incremental recalculation.
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={handleBoostArpu}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline font-label text-label-sm text-on-surface hover:border-indigo-accent transition-colors duration-state-change"
                    >
                      +10% ARPU
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Cards Section */}
        <section id="features" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg pb-section">
          <div className="flex flex-col gap-gutter-sm mb-gutter-xl max-w-2xl">
            <h2 className="font-headline text-headline-lg text-on-surface">
              Engineered for Complex Financial Models
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Every edit traverses a topological dependency graph instead of brute-forcing the
              entire workbook.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md h-full">
              <div className="w-10 h-10 rounded-lg bg-success-container border border-success flex items-center justify-center text-success">
                <Zap className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-on-surface">
                Intelligent Recalculation
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Only downstream cells affected by an assumption change are re-evaluated. Unrelated
                sheets and static schedules remain cached in memory.
              </p>
            </article>

            <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md h-full">
              <div className="w-10 h-10 rounded-lg bg-primary-container border border-indigo-accent flex items-center justify-center text-accent-text">
                <GitBranch className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-on-surface">Dependency Tracking</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Inspect precedent inputs and dependent outputs for any cell, or open the interactive
                directed graph to audit multi-tab revenue rollups.
              </p>
            </article>

            <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md h-full">
              <div className="w-10 h-10 rounded-lg bg-error-container border border-error flex items-center justify-center text-error">
                <AlertTriangle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-on-surface">
                Circular Reference Detection
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Real-time cycle detection isolates self-referential loops in red before they corrupt
                cash flow projections or debt-service schedules.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-title text-title-md text-on-surface">FinGraph</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Enterprise Financial Modeling Engine
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg flex-wrap">
            <button
              type="button"
              onClick={() => navigate('/workspace')}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Workspace
            </button>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Analytics
            </button>
            <button
              type="button"
              onClick={() => navigate('/scenarios')}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Scenarios
            </button>
            <button
              type="button"
              onClick={() => navigate('/benchmark')}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Benchmarks
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
