import React, { useState, useRef, useMemo } from 'react';
import AppShell from '../components/AppShell.jsx';
import { Engine } from '../engine.js';
import { useWorkbook } from '../context/WorkbookContext.jsx';
import { formatCurrency } from '../utils/workbook.js';

const PRESETS = {
  base: { label: 'Base', growth: 14.2, margin: 72.9, opex: 44.5, churn: 1.8 },
  opt: { label: 'Optimistic', growth: 26.5, margin: 78.0, opex: 40.0, churn: 1.1 },
  pess: { label: 'Pessimistic', growth: 4.0, margin: 68.0, opex: 53.0, churn: 3.2 },
};

function evaluateScenarioWithEngine(params, baseRevenue = 4220000) {
  const e = new Engine({
    A1: String(baseRevenue), // Prior year baseline
    A2: String(params.growth), // Growth %
    A3: String(params.churn), // Churn %
    A4: String(params.margin), // Gross margin %
    A5: String(params.opex), // OpEx %
    B1: '=A1*(1+A2/100)*(1-(A3-1.8)*0.02)', // Projected Revenue
    B2: '=B1*(A4/100)', // Gross Profit
    B3: '=B1*((A4-A5)/100)', // Net Profit
    B4: '=A4-A5', // Net Margin %
  });
  return {
    revenue: e.values.B1,
    grossProfit: e.values.B2,
    netProfit: e.values.B3,
    netMargin: e.values.B4,
  };
}

export default function WhatIfScenarioAnalysis({ navigate }) {
  const { engine: mainEngine, editCell } = useWorkbook();
  const [activePreset, setActivePreset] = useState('base');
  const [growth, setGrowth] = useState(PRESETS.base.growth);
  const [margin, setMargin] = useState(PRESETS.base.margin);
  const [opex, setOpex] = useState(PRESETS.base.opex);
  const [churn, setChurn] = useState(PRESETS.base.churn);
  const [recalcMs, setRecalcMs] = useState(0.24);
  const [appliedMsg, setAppliedMsg] = useState('');

  const scenarioEngineRef = useRef(
    new Engine({
      A1: '4220000',
      A2: String(PRESETS.base.growth),
      A3: String(PRESETS.base.churn),
      A4: String(PRESETS.base.margin),
      A5: String(PRESETS.base.opex),
      B1: '=A1*(1+A2/100)*(1-(A3-1.8)*0.02)',
      B2: '=B1*(A4/100)',
      B3: '=B1*((A4-A5)/100)',
      B4: '=A4-A5',
    })
  );

  const se = scenarioEngineRef.current;

  const updateDriver = (cell, val, setter) => {
    setter(val);
    const res = se.edit(cell, String(val));
    setRecalcMs(res.ms);
    setAppliedMsg('');
  };

  const selectPreset = (key) => {
    setActivePreset(key);
    const p = PRESETS[key];
    setGrowth(p.growth);
    setMargin(p.margin);
    setOpex(p.opex);
    setChurn(p.churn);
    const t0 = performance.now();
    se.edit('A2', String(p.growth));
    se.edit('A4', String(p.margin));
    se.edit('A5', String(p.opex));
    se.edit('A3', String(p.churn));
    setRecalcMs(performance.now() - t0);
    setAppliedMsg('');
  };

  const comparison = useMemo(
    () => ({
      pess: evaluateScenarioWithEngine(PRESETS.pess),
      base: evaluateScenarioWithEngine(PRESETS.base),
      opt: evaluateScenarioWithEngine(PRESETS.opt),
    }),
    []
  );

  const applyToMainWorkbook = () => {
    const currentRev = typeof mainEngine.values.E3 === 'number' ? mainEngine.values.E3 : 4820000;
    const scaleFactor = currentRev > 0 ? se.values.B1 / currentRev : 1;
    const d1 = Math.round((typeof mainEngine.values.D1 === 'number' ? mainEngine.values.D1 : 1310000) * scaleFactor);
    const d4 = Math.round(se.values.B1 * ((100 - margin) / 100) * 0.36);
    const d5 = Math.round(se.values.B1 * (opex / 100) * 0.35);
    editCell('D1', String(d1));
    editCell('D4', String(d4));
    editCell('D5', String(d5));
    setAppliedMsg('Applied scenario drivers to Q3 workbook cells (D1, D4, D5)');
  };

  return (
    <AppShell
      currentRoute="/scenarios"
      navigate={navigate}
      title="What-If Scenario Analysis"
      headerRight={
        <div
          role="tablist"
          aria-label="Scenario presets"
          className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-lg bg-surface-container border border-outline"
        >
          {Object.entries(PRESETS).map(([key, p]) => {
            const active = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectPreset(key)}
                className={`px-gutter-sm py-gutter-xs rounded font-label text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      }
    >
      <div className="flex-1 p-gutter-md lg:p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Interactive Sliders Panel */}
        <section aria-label="Financial Assumptions" className="lg:col-span-5 flex flex-col gap-gutter-md">
          <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-lg">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Model Assumptions</h2>
              <p className="font-body text-body-sm text-on-surface-variant text-balance">
                Adjust drivers to recompute downstream outcomes in real time.
              </p>
            </div>

            <label className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">
                  Revenue Growth Rate
                </span>
                <span className="font-mono text-mono-md text-accent-text tabular-nums">
                  {growth >= 0 ? '+' : ''}
                  {growth.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="-5"
                max="40"
                step="0.5"
                value={growth}
                onChange={(ev) => updateDriver('A2', parseFloat(ev.target.value), setGrowth)}
                className="w-full h-2 bg-surface-container-highest rounded-full appearance-none cursor-pointer accent-indigo-accent"
              />
            </label>

            <label className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">
                  Gross Margin Target
                </span>
                <span className="font-mono text-mono-md text-accent-text tabular-nums">
                  {margin.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="55"
                max="85"
                step="0.5"
                value={margin}
                onChange={(ev) => updateDriver('A4', parseFloat(ev.target.value), setMargin)}
                className="w-full h-2 bg-surface-container-highest rounded-full appearance-none cursor-pointer accent-indigo-accent"
              />
            </label>

            <label className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">
                  OpEx Ratio (% of Revenue)
                </span>
                <span className="font-mono text-mono-md text-accent-text tabular-nums">
                  {opex.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="30"
                max="65"
                step="0.5"
                value={opex}
                onChange={(ev) => updateDriver('A5', parseFloat(ev.target.value), setOpex)}
                className="w-full h-2 bg-surface-container-highest rounded-full appearance-none cursor-pointer accent-indigo-accent"
              />
            </label>

            <label className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Monthly Logo Churn</span>
                <span className="font-mono text-mono-md text-accent-text tabular-nums">
                  {churn.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.1"
                value={churn}
                onChange={(ev) => updateDriver('A3', parseFloat(ev.target.value), setChurn)}
                className="w-full h-2 bg-surface-container-highest rounded-full appearance-none cursor-pointer accent-indigo-accent"
              />
            </label>

            <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={applyToMainWorkbook}
                className="w-full px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-indigo-accent transition-colors duration-state-change"
              >
                Apply Drivers to Spreadsheet
              </button>
              {appliedMsg && (
                <p className="font-body text-body-sm text-success" role="status">
                  {appliedMsg}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Real-Time Comparison of Outcomes */}
        <section
          aria-label="Scenario Outcomes Comparison"
          className="lg:col-span-7 flex flex-col gap-gutter-lg"
        >
          {/* Live Active Outcome Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <article className="bg-surface-container border border-indigo-accent rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
              <header className="flex items-center justify-between">
                <h2 className="font-label text-label-md text-on-surface-variant">
                  Projected Annual Revenue
                </h2>
                <span className="font-label text-label-sm text-accent-text">Live</span>
              </header>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                {formatCurrency(se.values.B1)}
              </p>
            </article>

            <article className="bg-surface-container border border-success rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
              <header className="flex items-center justify-between">
                <h2 className="font-label text-label-md text-on-surface-variant">
                  Projected Net Profit
                </h2>
                <span className="font-mono text-mono-sm text-success tabular-nums">
                  {Number(se.values.B4).toFixed(1)}%
                </span>
              </header>
              <p className="font-headline text-headline-lg text-success tabular-nums">
                {formatCurrency(se.values.B3)}
              </p>
            </article>
          </div>

          {/* 3-Scenario Comparison Table */}
          <div className="bg-surface-container border border-outline rounded-lg overflow-hidden">
            <div className="px-gutter-lg py-gutter-md bg-surface-container-low border-b border-outline flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">
                Base vs. Optimistic vs. Pessimistic
              </h2>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                {recalcMs.toFixed(2)} ms live diff
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline bg-surface-container-low">
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                      Metric
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-error text-right">
                      Pessimistic
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-accent-text text-right">
                      Base Case
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-success text-right">
                      Optimistic
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">
                      Revenue Growth
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-surface-variant tabular-nums">
                      +{PRESETS.pess.growth.toFixed(1)}%
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-surface tabular-nums">
                      +{PRESETS.base.growth.toFixed(1)}%
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-success tabular-nums">
                      +{PRESETS.opt.growth.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">
                      Annual Revenue
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-surface-variant tabular-nums">
                      {formatCurrency(comparison.pess.revenue)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-surface tabular-nums">
                      {formatCurrency(comparison.base.revenue)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-success tabular-nums">
                      {formatCurrency(comparison.opt.revenue)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">
                      Gross Profit
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-surface-variant tabular-nums">
                      {formatCurrency(comparison.pess.grossProfit)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-surface tabular-nums">
                      {formatCurrency(comparison.base.grossProfit)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-success tabular-nums">
                      {formatCurrency(comparison.opt.grossProfit)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface font-semibold">
                      Net Profit
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-error-container tabular-nums">
                      {formatCurrency(comparison.pess.netProfit)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-on-surface font-semibold tabular-nums">
                      {formatCurrency(comparison.base.netProfit)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right text-success font-semibold tabular-nums">
                      {formatCurrency(comparison.opt.netProfit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
