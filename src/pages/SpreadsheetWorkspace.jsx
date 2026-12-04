import React, { useState, useEffect } from 'react';
import {
  Save,
  FolderOpen,
  Download,
  Gauge,
  DollarSign,
  TrendingUp,
  GitCommitHorizontal,
  Timer,
  GitBranch,
  AlertCircle,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import { useWorkbook } from '../context/WorkbookContext.jsx';
import { column } from '../engine.js';
import {
  CELL_LABELS,
  formatCurrency,
  formatCellDisplay,
  DEFAULT_WORKBOOK_SEED,
} from '../utils/workbook.js';

export default function SpreadsheetWorkspace({ navigate }) {
  const {
    engine,
    selectedCell,
    setSelectedCell,
    lastStats,
    cycles,
    cloudStatus,
    editCell,
    resetWorkbook,
    saveToCloud,
    loadFromCloud,
    exportJson,
  } = useWorkbook();

  const [draft, setDraft] = useState(engine.raw[selectedCell] ?? '');
  const [rows, setRows] = useState(10);
  const [cols, setCols] = useState(5); // A..E default, expandable
  const [cloudModal, setCloudModal] = useState(null); // 'save' | 'load' | null
  const [workbookId, setWorkbookId] = useState('q4-fy26-saas');
  const [accessKey, setAccessKey] = useState('');

  useEffect(() => {
    setDraft(engine.raw[selectedCell] ?? '');
  }, [selectedCell, engine.raw]);

  const handleSelectCell = (cellId) => {
    setSelectedCell(cellId);
    setDraft(engine.raw[cellId] ?? '');
  };

  const handleApplyFormula = (ev) => {
    ev.preventDefault();
    editCell(selectedCell, draft);
  };

  const totalRev = typeof engine.values.E3 === 'number' ? engine.values.E3 : 0;
  const netProfit = typeof engine.values.E6 === 'number' ? engine.values.E6 : 0;
  const netMarginPct = totalRev > 0 ? ((netProfit / totalRev) * 100).toFixed(1) + '%' : '0.0%';

  const affectedSet = new Set(lastStats.affected || []);
  const selectedRaw = engine.raw[selectedCell] ?? '';
  const selectedVal = engine.values[selectedCell];
  const isSelectedError = typeof selectedVal === 'string' && selectedVal.startsWith('#');
  const isSelectedCycle = selectedVal === '#CYCLE!';
  const isSelectedRecalc = affectedSet.has(selectedCell);

  const precedents = [...(engine.nodes.get(selectedCell)?.deps || [])];
  const dependents = [...(engine.reverse.get(selectedCell) || [])];

  const handleCloudSubmit = async (ev) => {
    ev.preventDefault();
    if (!workbookId.trim()) return;
    if (cloudModal === 'save') {
      const ok = await saveToCloud(workbookId.trim(), accessKey);
      if (ok) setCloudModal(null);
    } else if (cloudModal === 'load') {
      const ok = await loadFromCloud(workbookId.trim(), accessKey);
      if (ok) setCloudModal(null);
    }
  };

  const colHeaders = ['A', 'B (Q1)', 'C (Q2)', 'D (Q3)', 'E (FY Total)'];

  return (
    <AppShell
      currentRoute="/workspace"
      navigate={navigate}
      title="Main Spreadsheet Workspace"
      badge={
        <span className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success font-label text-label-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
          <span>Engine Ready</span>
        </span>
      }
      headerRight={
        <>
          <button
            type="button"
            onClick={() => setCloudModal('save')}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container text-on-surface border border-outline font-label text-label-md hover:bg-surface-container-high transition-colors duration-state-change"
          >
            <Save className="w-3.5 h-3.5 text-on-surface-variant" strokeWidth={1.75} aria-hidden="true" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={() => setCloudModal('load')}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container text-on-surface border border-outline font-label text-label-md hover:bg-surface-container-high transition-colors duration-state-change"
          >
            <FolderOpen className="w-3.5 h-3.5 text-on-surface-variant" strokeWidth={1.75} aria-hidden="true" />
            <span>Load</span>
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container text-on-surface border border-outline font-label text-label-md hover:bg-surface-container-high transition-colors duration-state-change"
          >
            <Download className="w-3.5 h-3.5 text-on-surface-variant" strokeWidth={1.75} aria-hidden="true" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/benchmark')}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-indigo-accent transition-colors duration-state-change"
          >
            <Gauge className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Benchmark</span>
          </button>
        </>
      }
    >
      <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
        {/* KPI Summary Cards */}
        <section aria-label="Model KPIs" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">Total Revenue</h2>
              <DollarSign className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatCurrency(totalRev)}
              </p>
              <span className="font-label text-label-sm text-success tabular-nums">E3 Live</span>
            </div>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">Net Profit</h2>
              <TrendingUp className="w-4 h-4 text-success" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatCurrency(netProfit)}
              </p>
              <span className="font-label text-label-sm text-success tabular-nums">
                {netMarginPct}
              </span>
            </div>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">Recalculated Cells</h2>
              <GitCommitHorizontal className="w-4 h-4 text-success" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <p className="font-headline text-headline-md text-success tabular-nums">
                {lastStats.formulas} / {lastStats.total}
              </p>
              <span className="font-label text-label-sm text-on-surface-variant">Incremental</span>
            </div>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <header className="flex items-center justify-between">
              <h2 className="font-label text-label-md text-on-surface-variant">Execution Time</h2>
              <Timer className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {lastStats.ms.toFixed(2)} ms
              </p>
              <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                vs {lastStats.fullMs.toFixed(2)} ms full
              </span>
            </div>
          </article>
        </section>

        {/* Formula Bar */}
        <form
          onSubmit={handleApplyFormula}
          aria-label="Formula Bar"
          className="bg-surface-container border border-outline rounded-lg p-gutter-sm flex flex-wrap items-center gap-gutter-sm"
        >
          <div className="flex items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant px-gutter-xs">
              Cell
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-indigo-accent font-mono text-mono-md text-accent-text min-w-12 text-center">
              {selectedCell}
            </span>
          </div>
          <div className="h-5 w-px bg-outline-variant" />
          <span className="font-mono text-mono-md text-on-surface-variant px-gutter-xs">fx</span>
          <input
            type="text"
            value={draft}
            onChange={(ev) => setDraft(ev.target.value)}
            aria-label="Cell formula input"
            placeholder="Enter value or =FORMULA (e.g. =SUM(B1:D1))"
            className="flex-1 min-w-48 bg-surface-container-low border border-outline rounded px-gutter-sm py-gutter-xs font-mono text-mono-md text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-indigo-accent"
          />
          <button
            type="submit"
            className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-indigo-accent transition-colors duration-state-change"
          >
            Apply
          </button>
        </form>

        {/* Workspace Grid + Dependency Inspector */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-start">
          {/* Spreadsheet Grid */}
          <section
            aria-label="Financial Spreadsheet"
            className="xl:col-span-8 bg-surface-container border border-outline rounded-lg overflow-hidden"
          >
            <div className="px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-md flex-wrap">
                <span className="font-title text-title-md text-on-surface">FY26 P&amp;L Schedule</span>
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-success">
                  <span className="w-2 h-2 rounded-sm bg-success" aria-hidden="true" />
                  <span>Recalculated</span>
                </span>
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-error">
                  <span className="w-2 h-2 rounded-sm bg-error" aria-hidden="true" />
                  <span>Circular Error</span>
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => resetWorkbook(DEFAULT_WORKBOOK_SEED)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline font-label text-label-sm text-on-surface-variant hover:text-on-surface"
                  title="Reset to default FY26 model"
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                  <span>Reset Model</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
              <table className="w-full border-collapse text-left">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-surface-container-low border-b border-outline">
                    <th className="w-10 px-gutter-sm py-gutter-xs border-r border-outline font-mono text-mono-sm text-on-surface-variant text-center" />
                    {Array.from({ length: cols }, (_, cIdx) => (
                      <th
                        key={cIdx}
                        className={`px-gutter-md py-gutter-xs border-r border-outline last:border-r-0 font-mono text-mono-sm text-on-surface-variant ${
                          cIdx === 0 ? 'text-left min-w-[180px]' : 'text-right min-w-[120px]'
                        }`}
                      >
                        {colHeaders[cIdx] || column(cIdx + 1)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                  {Array.from({ length: rows }, (_, rIdx) => {
                    const rNum = rIdx + 1;
                    return (
                      <tr key={rNum}>
                        <td className="px-gutter-sm py-gutter-sm border-r border-outline bg-surface-container-low text-on-surface-variant text-center">
                          {rNum}
                        </td>
                        {Array.from({ length: cols }, (_, cIdx) => {
                          const cellId = column(cIdx + 1) + rNum;
                          const raw = engine.raw[cellId];
                          const val = engine.values[cellId];
                          const isSelected = selectedCell === cellId;
                          const isError = typeof val === 'string' && val.startsWith('#');
                          const isFormula = typeof raw === 'string' && raw.startsWith('=');
                          const isAffected = affectedSet.has(cellId) && isFormula && !isError;
                          const isSummaryRow = rNum === 3 || rNum === 6;

                          let cellClasses =
                            'px-gutter-md py-gutter-sm border-r border-outline-variant last:border-r-0 cursor-pointer transition-colors duration-state-change ';
                          if (cIdx === 0) {
                            cellClasses += 'font-body text-body-sm text-left ';
                            cellClasses += isSummaryRow
                              ? 'text-on-surface font-semibold '
                              : isError
                              ? 'text-on-error-container '
                              : 'text-on-surface ';
                          } else {
                            cellClasses += 'text-right tabular-nums ';
                            if (isError) {
                              cellClasses +=
                                'bg-error-container/70 text-on-error-container font-semibold ';
                            } else if (isAffected && (isSummaryRow || cIdx === 4)) {
                              cellClasses +=
                                'bg-success-container/35 text-success font-semibold ';
                            } else if (isFormula) {
                              cellClasses += 'text-accent-text ';
                            } else {
                              cellClasses += 'text-on-surface ';
                            }
                          }

                          if (isSelected) {
                            cellClasses += 'ring-1 ring-inset ring-indigo-accent bg-surface-container-high ';
                          } else if (!isError) {
                            cellClasses += 'hover:bg-surface-container-high ';
                          }

                          return (
                            <td
                              key={cellId}
                              data-cell={cellId}
                              title={raw || cellId}
                              onClick={() => handleSelectCell(cellId)}
                              className={cellClasses}
                            >
                              {formatCellDisplay(cellId, val, raw)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-gutter-md py-gutter-xs bg-surface-container-low border-t border-outline flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setRows((r) => r + 10)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline font-label text-label-sm text-on-surface-variant hover:text-on-surface"
                >
                  <Plus className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                  <span>Add 10 Rows</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCols((c) => Math.min(12, c + 1))}
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline font-label text-label-sm text-on-surface-variant hover:text-on-surface"
                >
                  <Plus className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                  <span>Add Column</span>
                </button>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant" role="status">
                {cloudStatus.message}
              </span>
            </div>
          </section>

          {/* Dependency Inspector Panel */}
          <aside
            aria-label="Dependency Inspector"
            className="xl:col-span-4 bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <GitBranch className="w-4 h-4 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="font-title text-title-md text-on-surface">Dependency Inspector</h2>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-indigo-accent font-mono text-mono-sm">
                {selectedCell}
              </span>
            </div>

            {/* Selected Cell Details */}
            <div className="flex flex-col gap-gutter-xs bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-on-surface-variant">Formula</span>
                <span
                  className={`font-label text-label-sm ${
                    isSelectedCycle || isSelectedError
                      ? 'text-error'
                      : isSelectedRecalc
                      ? 'text-success'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {isSelectedCycle
                    ? 'Circular Error'
                    : isSelectedError
                    ? `Error (${selectedVal})`
                    : isSelectedRecalc
                    ? `Recalculated (${lastStats.ms.toFixed(2)} ms)`
                    : 'Cached'}
                </span>
              </div>
              <code className="font-mono text-mono-md text-on-surface break-all">
                {selectedRaw || '(Empty)'}
              </code>
            </div>

            {/* Precedents */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md text-on-surface-variant">
                Precedents (Inputs)
              </h3>
              {precedents.length === 0 ? (
                <p className="font-mono text-mono-sm text-on-surface-variant px-gutter-sm py-gutter-xs rounded bg-surface-container-low border border-outline-variant">
                  No cell references
                </p>
              ) : (
                <ul className="flex flex-col gap-gutter-xs">
                  {precedents.map((depId) => (
                    <li key={depId}>
                      <button
                        type="button"
                        onClick={() => handleSelectCell(depId)}
                        className="w-full flex items-center justify-between px-gutter-sm py-gutter-xs rounded bg-surface-container-low border border-outline-variant hover:border-indigo-accent font-mono text-mono-sm transition-colors duration-state-change"
                      >
                        <span className="text-accent-text">
                          {depId}
                          {CELL_LABELS[depId] ? ` · ${CELL_LABELS[depId]}` : ''}
                        </span>
                        <span className="text-on-surface tabular-nums">
                          {formatCellDisplay(depId, engine.values[depId], engine.raw[depId])}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Direct Dependents */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md text-on-surface-variant">
                Direct Dependents
              </h3>
              {dependents.length === 0 ? (
                <p className="font-mono text-mono-sm text-on-surface-variant px-gutter-sm py-gutter-xs rounded bg-surface-container-low border border-outline-variant">
                  No downstream dependents
                </p>
              ) : (
                <div className="flex flex-wrap gap-gutter-xs">
                  {dependents.slice(0, 16).map((depId) => (
                    <button
                      key={depId}
                      type="button"
                      onClick={() => handleSelectCell(depId)}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface-container-low border border-outline-variant hover:border-indigo-accent font-mono text-mono-sm text-accent-text"
                    >
                      {depId}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Circular Reference Error Alert */}
            {cycles.length > 0 && (
              <div className="rounded-lg bg-error-container border border-error p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs text-on-error-container">
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-label text-label-md">Circular Reference Detected</span>
                </div>
                <p className="font-body text-body-sm text-on-error-container">
                  Cycle path:{' '}
                  <span className="font-mono">{cycles[0].join(' → ')}</span>. Break dependency in{' '}
                  <span className="font-mono">{cycles[0][0]}</span> or{' '}
                  <span className="font-mono">{cycles[0][1] || cycles[0][0]}</span> to restore
                  convergence.
                </p>
                <div className="flex items-center gap-gutter-md pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => navigate('/dependency-graph')}
                    className="font-label text-label-sm text-on-error-container underline hover:text-on-surface"
                  >
                    View cycle in Dependency Graph
                  </button>
                  <button
                    type="button"
                    onClick={() => editCell(cycles[0][0], '12000')}
                    className="px-gutter-sm py-gutter-xs rounded bg-surface-container text-on-surface border border-outline font-label text-label-sm hover:border-indigo-accent"
                  >
                    Fix {cycles[0][0]}
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Cloud Workbook Save/Load Modal */}
      {cloudModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={cloudModal === 'save' ? 'Save Workbook to MongoDB' : 'Load Workbook from MongoDB'}
          className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                {cloudModal === 'save' ? 'Save Workbook to Cloud' : 'Load Workbook from Cloud'}
              </h2>
              <button
                type="button"
                onClick={() => setCloudModal(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              >
                <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCloudSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">
                  Workbook ID
                </span>
                <input
                  type="text"
                  required
                  value={workbookId}
                  onChange={(ev) => setWorkbookId(ev.target.value)}
                  placeholder="e.g. q4-fy26-saas"
                  className="bg-surface-container-low border border-outline rounded px-gutter-sm py-gutter-sm font-mono text-mono-md text-on-surface focus:outline-none focus:border-indigo-accent"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">
                  Access Key (Bearer Token)
                </span>
                <input
                  type="password"
                  value={accessKey}
                  onChange={(ev) => setAccessKey(ev.target.value)}
                  placeholder="Enter DEMO_ACCESS_KEY"
                  className="bg-surface-container-low border border-outline rounded px-gutter-sm py-gutter-sm font-mono text-mono-md text-on-surface focus:outline-none focus:border-indigo-accent"
                />
              </label>

              {cloudStatus.type === 'error' && (
                <p className="font-body text-body-sm text-error" role="alert">
                  {cloudStatus.message}
                </p>
              )}

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setCloudModal(null)}
                  className="px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline font-label text-label-md text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-indigo-accent"
                >
                  {cloudModal === 'save' ? 'Save to MongoDB' : 'Load from MongoDB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
