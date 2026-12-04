import React, { useState, useMemo, useRef } from 'react';
import { ZoomOut, ZoomIn } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import { useWorkbook } from '../context/WorkbookContext.jsx';
import { buildDependencyGraph } from '../utils/workbook.js';

export default function DependencyGraph({ navigate }) {
  const { engine, version, lastStats, selectedCell, setSelectedCell } = useWorkbook();
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const graph = useMemo(
    () => buildDependencyGraph(engine, lastStats.affected),
    [engine, version, lastStats.affected]
  );

  const activeNode =
    graph.nodes.find((n) => n.id === selectedCell) || graph.nodes[0] || null;

  const recalcCount = graph.nodes.filter((n) => n.isRecalc && !n.isCycle).length;
  const cycleCount = graph.nodes.filter((n) => n.isCycle).length;
  const cachedCount = graph.nodes.length - recalcCount - cycleCount;

  const handleMouseDown = (ev) => {
    if (ev.target.closest('.graph-node')) return;
    setDragging(true);
    dragStartRef.current = { x: ev.clientX - pan.x, y: ev.clientY - pan.y };
  };

  const handleMouseMove = (ev) => {
    if (!dragging) return;
    setPan({
      x: ev.clientX - dragStartRef.current.x,
      y: ev.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => setDragging(false);

  const handleReset = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <AppShell
      currentRoute="/dependency-graph"
      navigate={navigate}
      title="Dependency Graph"
      headerRight={
        <div className="flex items-center gap-gutter-sm">
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setScale((s) => Math.max(0.5, +(s - 0.15).toFixed(2)))}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container text-on-surface border border-outline hover:bg-surface-container-high"
          >
            <ZoomOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setScale((s) => Math.min(1.8, +(s + 0.15).toFixed(2)))}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container text-on-surface border border-outline hover:bg-surface-container-high"
          >
            <ZoomIn className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-gutter-sm py-gutter-xs rounded bg-surface-container text-on-surface border border-outline font-label text-label-md hover:bg-surface-container-high"
          >
            Reset View
          </button>
        </div>
      }
    >
      <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
        {/* Legend & Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-surface-container border border-outline rounded-lg px-gutter-md py-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-lg">
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface">
              <span className="w-3 h-3 rounded-full bg-success" aria-hidden="true" />
              <span>Recalculated Node ({recalcCount})</span>
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface">
              <span className="w-3 h-3 rounded-full bg-error" aria-hidden="true" />
              <span>Circular Dependency ({cycleCount})</span>
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface-variant">
              <span
                className="w-3 h-3 rounded-full bg-secondary border border-outline"
                aria-hidden="true"
              />
              <span>Cached / Unchanged ({cachedCount})</span>
            </span>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            Drag canvas to pan · Click node to inspect
          </span>
        </div>

        {/* Interactive Directed Graph Canvas */}
        <section
          aria-label="Directed Dependency Graph"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="relative bg-surface-container-low border border-outline rounded-xl overflow-hidden min-h-[420px] flex-1 cursor-grab active:cursor-grabbing select-none p-gutter-md"
        >
          <svg
            viewBox={`0 0 ${graph.width} ${graph.height}`}
            className="w-full h-auto transition-transform duration-state-change"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
              transformOrigin: 'center center',
            }}
          >
            <defs>
              <marker
                id="arrow-emerald"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#10B981" />
              </marker>
              <marker
                id="arrow-slate"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#64748B" />
              </marker>
              <marker
                id="arrow-red"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#EF4444" />
              </marker>
            </defs>

            {/* Directed Edges */}
            {graph.edges.map((edge) => {
              const x1 = edge.from.x + edge.from.width;
              const y1 = edge.from.y + edge.from.height / 2;
              const x2 = edge.to.x;
              const y2 = edge.to.y + edge.to.height / 2;

              if (edge.isCycle) {
                const mx = (x1 + x2) / 2;
                const offset = edge.from.id < edge.to.id ? -32 : 32;
                const d = `M ${x1} ${y1} Q ${mx} ${(y1 + y2) / 2 + offset} ${x2} ${y2}`;
                return (
                  <path
                    key={edge.id}
                    d={d}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2.5"
                    markerEnd="url(#arrow-red)"
                  />
                );
              }

              return (
                <line
                  key={edge.id}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={edge.isActive ? '#10B981' : '#64748B'}
                  strokeWidth={edge.isActive ? '2' : '1.5'}
                  strokeDasharray={edge.isActive ? undefined : '4 4'}
                  markerEnd={edge.isActive ? 'url(#arrow-emerald)' : 'url(#arrow-slate)'}
                />
              );
            })}

            {/* Graph Nodes */}
            {graph.nodes.map((node) => {
              const isSelected = activeNode?.id === node.id;
              let fill = '#172033';
              let stroke = '#334155';
              let titleColor = '#94A3B8';
              let valueColor = '#F1F5F9';

              if (node.isCycle || node.isError) {
                fill = '#450A0A';
                stroke = '#EF4444';
                titleColor = '#FECACA';
                valueColor = '#EF4444';
              } else if (node.isRecalc) {
                fill = '#064E3B';
                stroke = '#10B981';
                titleColor = '#A7F3D0';
                valueColor = '#F1F5F9';
              }

              return (
                <g
                  key={node.id}
                  className="graph-node cursor-pointer"
                  onClick={() => setSelectedCell(node.id)}
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.width}
                    height={node.height}
                    rx="8"
                    fill={fill}
                    stroke={isSelected ? '#818CF8' : stroke}
                    strokeWidth={isSelected ? '3' : '2'}
                  />
                  <text
                    x={node.x + 12}
                    y={node.y + 24}
                    fill={titleColor}
                    fontFamily="JetBrains Mono"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {node.label.length > 18 ? node.label.slice(0, 17) + '…' : node.label}
                  </text>
                  <text
                    x={node.x + 12}
                    y={node.y + 46}
                    fill={valueColor}
                    fontFamily="JetBrains Mono"
                    fontSize="13"
                    fontWeight="600"
                  >
                    {node.displayValue}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        {/* Selected Node Detail Strip */}
        {activeNode && (
          <section
            aria-label="Selected Node Details"
            className="bg-surface-container border border-outline rounded-lg p-gutter-md grid grid-cols-1 md:grid-cols-5 gap-gutter-md items-center"
          >
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">Selected Node</span>
              <p className="font-mono text-title-md text-accent-text">{activeNode.id}</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">Formula</span>
              <p className="font-mono text-mono-md text-on-surface truncate">{activeNode.raw}</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">
                Evaluated Value
              </span>
              <p className="font-mono text-title-md text-on-surface tabular-nums">
                {activeNode.displayValue}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">Graph State</span>
              <p
                className={`font-label text-label-lg ${
                  activeNode.isCycle || activeNode.isError
                    ? 'text-error'
                    : activeNode.isRecalc
                    ? 'text-success'
                    : 'text-on-surface-variant'
                }`}
              >
                {activeNode.state}
              </p>
            </div>
            <div className="flex justify-start md:justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelectedCell(activeNode.id);
                  navigate('/workspace');
                }}
                className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-indigo-accent transition-colors duration-state-change"
              >
                Edit in Spreadsheet
              </button>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
