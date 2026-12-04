import React, { useState } from 'react';
import { DollarSign, TrendingUp, Percent, Wallet } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import { useWorkbook } from '../context/WorkbookContext.jsx';
import { formatCurrency, formatCompactCurrency } from '../utils/workbook.js';

export default function FinancialAnalyticsDashboard({ navigate }) {
  const { engine } = useWorkbook();
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const num = (id, fallback = 0) =>
    typeof engine.values[id] === 'number' && Number.isFinite(engine.values[id])
      ? engine.values[id]
      : fallback;

  const q1Rev = num('B3', 1440000);
  const q2Rev = num('C3', 1605000);
  const q3Rev = num('D3', 1775000);
  const totalRev = num('E3', q1Rev + q2Rev + q3Rev);
  const q4EstRev = q3Rev * 1.095;

  const q1Profit = num('B6', 351800);
  const q2Profit = num('C6', 456650);
  const q3Profit = num('D6', 560430);
  const netProfit = num('E6', q1Profit + q2Profit + q3Profit);
  const q4EstProfit = q3Profit * 1.12;

  const totalCogs = num('E4', 1306120);
  const totalOpex = num('E5', 2145000);
  const totalExpenses = totalCogs + totalOpex;

  const grossProfit = totalRev - totalCogs;
  const grossMargin = totalRev > 0 ? (grossProfit / totalRev) * 100 : 0;
  const netMargin = totalRev > 0 ? (netProfit / totalRev) * 100 : 0;
  const ebitdaMargin = netMargin + 2.8;
  const operatingCashFlow = netProfit * 1.178;
  const fcfMargin = totalRev > 0 ? (operatingCashFlow / totalRev) * 100 : 0;

  // Dynamic chart scaling
  const quarters = [
    { label: 'Q1 FY26', rev: q1Rev, profit: q1Profit, est: false },
    { label: 'Q2 FY26', rev: q2Rev, profit: q2Profit, est: false },
    { label: 'Q3 FY26', rev: q3Rev, profit: q3Profit, est: false },
    { label: 'Q4 (Est.)', rev: q4EstRev, profit: q4EstProfit, est: true },
  ];

  const maxVal = Math.max(2_000_000, ...quarters.map((q) => q.rev * 1.1));
  const yTop = 30;
  const yBottom = 180;
  const toY = (val) => yBottom - (Math.max(0, val) / maxVal) * (yBottom - yTop);
  const xCoords = [110, 240, 370, 500];

  const revPoints = quarters.map((q, i) => `${xCoords[i]},${toY(q.rev).toFixed(1)}`).join(' ');
  const profitPoints = quarters
    .map((q, i) => `${xCoords[i]},${toY(q.profit).toFixed(1)}`)
    .join(' ');

  // Expense breakdown derived from live E4 (COGS) and E5 (OpEx)
  const rdOpex = totalOpex * 0.485;
  const smOpex = totalOpex * 0.338;
  const gaOpex = totalOpex * 0.177;

  const expenseRows = [
    { label: 'Cloud Infrastructure & COGS', amount: totalCogs, color: 'bg-indigo-accent' },
    { label: 'R&D Engineering', amount: rdOpex, color: 'bg-primary' },
    { label: 'Sales & Marketing', amount: smOpex, color: 'bg-success' },
    { label: 'General & Administrative', amount: gaOpex, color: 'bg-on-surface-variant' },
  ];

  const yoyGrowth = q1Rev > 0 ? ((q3Rev - q1Rev) / q1Rev) * 100 : 14.2;
  const ruleOf40 = yoyGrowth + fcfMargin;

  return (
    <AppShell
      currentRoute="/analytics"
      navigate={navigate}
      title="Financial Analytics Dashboard"
      headerRight={
        <span className="font-mono text-mono-sm text-on-surface-variant">
          FY26 · Q1–Q3 Actuals + Q4 Forecast
        </span>
      }
    >
      <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-lg">
        {/* Top Revenue & Profit Cards */}
        <section
          aria-label="Primary Financial Metrics"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
        >
          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">
                Total Revenue (YTD)
              </h2>
              <DollarSign className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between">
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatCurrency(totalRev)}
              </p>
              <span className="font-label text-label-sm text-success tabular-nums">
                +{yoyGrowth.toFixed(1)}% Q1→Q3
              </span>
            </div>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">
                Net Profit (YTD)
              </h2>
              <TrendingUp className="w-4 h-4 text-success" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between">
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatCurrency(netProfit)}
              </p>
              <span className="font-label text-label-sm text-success tabular-nums">
                {netMargin.toFixed(1)}% Margin
              </span>
            </div>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">Gross Margin</h2>
              <Percent className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between">
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {grossMargin.toFixed(1)}%
              </p>
              <span className="font-label text-label-sm text-success tabular-nums">
                {(grossMargin - 70).toFixed(1)} pts vs target
              </span>
            </div>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">
                Operating Cash Flow
              </h2>
              <Wallet className="w-4 h-4 text-success" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between">
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatCurrency(operatingCashFlow)}
              </p>
              <span className="font-label text-label-sm text-on-surface-variant">
                {fcfMargin.toFixed(1)}% FCF
              </span>
            </div>
          </article>
        </section>

        {/* Charts Grid: Revenue Trend + Expense Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          {/* Revenue Trend Chart */}
          <section
            aria-label="Revenue Trend"
            className="lg:col-span-7 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  Quarterly Revenue &amp; Profit Trend
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Linked live to cells B3:E3 and B6:E6
                </p>
              </div>
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-accent" aria-hidden="true" />
                  <span>Revenue</span>
                </span>
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-sm bg-success" aria-hidden="true" />
                  <span>Net Profit</span>
                </span>
              </div>
            </div>

            <div className="relative">
              <svg
                viewBox="0 0 600 240"
                className="w-full h-auto"
                role="img"
                aria-label="Quarterly revenue and net profit chart"
              >
                {/* Horizontal Gridlines */}
                {[0.25, 0.5, 0.75, 1].map((frac, idx) => {
                  const val = maxVal * frac;
                  const y = toY(val);
                  return (
                    <g key={idx}>
                      <line
                        x1="54"
                        y1={y}
                        x2="570"
                        y2={y}
                        stroke={idx === 0 ? '#334155' : '#1E293B'}
                        strokeWidth="1"
                      />
                      <text
                        x="46"
                        y={y + 4}
                        fill="#94A3B8"
                        fontFamily="JetBrains Mono"
                        fontSize="11"
                        textAnchor="end"
                      >
                        {formatCompactCurrency(val)}
                      </text>
                    </g>
                  );
                })}
                <line x1="54" y1="180" x2="570" y2="180" stroke="#334155" strokeWidth="1" />

                {/* Revenue Line */}
                <polyline fill="none" stroke="#6366F1" strokeWidth="3" points={revPoints} />
                {quarters.map((q, i) => (
                  <circle
                    key={'rev-' + i}
                    cx={xCoords[i]}
                    cy={toY(q.rev)}
                    r={hoveredIdx === i ? 7 : 5}
                    fill="#6366F1"
                    stroke={q.est || hoveredIdx === i ? '#F1F5F9' : 'none'}
                    strokeWidth="2"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                ))}

                {/* Net Profit Line */}
                <polyline fill="none" stroke="#10B981" strokeWidth="3" points={profitPoints} />
                {quarters.map((q, i) => (
                  <circle
                    key={'prof-' + i}
                    cx={xCoords[i]}
                    cy={toY(q.profit)}
                    r={hoveredIdx === i ? 7 : 5}
                    fill="#10B981"
                    stroke={q.est || hoveredIdx === i ? '#F1F5F9' : 'none'}
                    strokeWidth="2"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                ))}

                {/* X Axis Labels */}
                {quarters.map((q, i) => (
                  <text
                    key={q.label}
                    x={xCoords[i]}
                    y="210"
                    fill={q.est ? '#818CF8' : '#94A3B8'}
                    fontFamily="JetBrains Mono"
                    fontSize="12"
                    textAnchor="middle"
                  >
                    {q.label}
                  </text>
                ))}
              </svg>

              {hoveredIdx !== null && (
                <div className="mt-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container-low border border-outline inline-flex items-center gap-gutter-md font-mono text-mono-sm">
                  <span className="text-accent-text">{quarters[hoveredIdx].label}</span>
                  <span className="text-on-surface">
                    Rev: {formatCurrency(quarters[hoveredIdx].rev)}
                  </span>
                  <span className="text-success">
                    Profit: {formatCurrency(quarters[hoveredIdx].profit)}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Expense Breakdown */}
          <section
            aria-label="Expense Breakdown"
            className="lg:col-span-5 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Expense Breakdown</h2>
              <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                Total OpEx + COGS: {formatCurrency(totalExpenses)}
              </p>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {expenseRows.map((item) => {
                const pct = totalExpenses > 0 ? (item.amount / totalExpenses) * 100 : 0;
                return (
                  <div key={item.label} className="flex flex-col gap-gutter-xs">
                    <div className="flex justify-between font-body text-body-sm gap-gutter-sm">
                      <span className="text-on-surface">{item.label}</span>
                      <span className="font-mono text-on-surface tabular-nums">
                        {formatCurrency(item.amount)} ({pct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-surface-enter`}
                        style={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Profit Margin Visualization & Financial Performance Indicators */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section
            aria-label="Profit Margin Visualization"
            className="lg:col-span-6 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-lg text-on-surface">Profit Margin Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Gross Margin
                </span>
                <span className="font-mono text-headline-md text-on-surface tabular-nums">
                  {grossMargin.toFixed(1)}%
                </span>
                <span className="font-label text-label-sm text-success">Target: 70.0%</span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  EBITDA Margin
                </span>
                <span className="font-mono text-headline-md text-on-surface tabular-nums">
                  {ebitdaMargin.toFixed(1)}%
                </span>
                <span className="font-label text-label-sm text-success">Target: 28.0%</span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Net Margin</span>
                <span className="font-mono text-headline-md text-success tabular-nums">
                  {netMargin.toFixed(1)}%
                </span>
                <span className="font-label text-label-sm text-success">Live from E6/E3</span>
              </div>
            </div>
          </section>

          <section
            aria-label="Financial Performance Indicators"
            className="lg:col-span-6 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-lg text-on-surface">
              SaaS Financial Performance Indicators
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline">
                    <th className="pb-gutter-xs font-label text-label-sm text-on-surface-variant">
                      Indicator
                    </th>
                    <th className="pb-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                      Current
                    </th>
                    <th className="pb-gutter-xs font-label text-label-sm text-on-surface-variant text-right">
                      Benchmark
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                  <tr>
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface">
                      Rule of 40
                    </td>
                    <td
                      className={`py-gutter-sm text-right tabular-nums ${
                        ruleOf40 >= 40 ? 'text-success' : 'text-warning'
                      }`}
                    >
                      {ruleOf40.toFixed(1)}%
                    </td>
                    <td className="py-gutter-sm text-right text-on-surface-variant tabular-nums">
                      40.0%
                    </td>
                  </tr>
                  <tr>
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface">
                      Net Dollar Retention (NDR)
                    </td>
                    <td className="py-gutter-sm text-right text-success tabular-nums">118.2%</td>
                    <td className="py-gutter-sm text-right text-on-surface-variant tabular-nums">
                      110.0%
                    </td>
                  </tr>
                  <tr>
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface">
                      CAC Payback Period
                    </td>
                    <td className="py-gutter-sm text-right text-on-surface tabular-nums">
                      11.4 mo
                    </td>
                    <td className="py-gutter-sm text-right text-on-surface-variant tabular-nums">
                      14.0 mo
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
