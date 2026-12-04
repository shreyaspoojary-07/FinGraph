import React, { useState } from 'react';
import {
  GitFork,
  PanelLeftClose,
  PanelLeftOpen,
  Table2,
  Network,
  BarChart3,
  SlidersHorizontal,
  Gauge,
  Home,
  Menu,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'workspace', label: 'Spreadsheet', path: '/workspace', icon: Table2 },
  { id: 'graph', label: 'Dependency Graph', path: '/dependency-graph', icon: Network },
  { id: 'analytics', label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { id: 'scenarios', label: 'What-If Scenarios', path: '/scenarios', icon: SlidersHorizontal },
  { id: 'benchmark', label: 'Benchmark', path: '/benchmark', icon: Gauge },
];

export default function AppShell({
  currentRoute,
  navigate,
  title,
  headerRight,
  badge,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <div className="bg-surface text-on-surface font-body antialiased min-h-screen flex">
      {/* Collapsible Sidebar Navigation */}
      <aside
        className={`hidden lg:flex flex-col ${
          collapsed ? 'w-16' : 'w-60'
        } min-h-screen bg-surface-container-low border-r border-outline-variant shrink-0 transition-all duration-surface-enter`}
      >
        <div className="h-16 px-gutter-md flex items-center justify-between border-b border-outline-variant">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-gutter-sm overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-accent rounded"
          >
            <span className="w-8 h-8 rounded bg-primary flex items-center justify-center text-on-primary shrink-0">
              <GitFork className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="font-headline text-title-lg text-on-surface tracking-tight">
                FinGraph
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors duration-state-change"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="p-gutter-sm flex-1 flex flex-col gap-gutter-xs">
          {!collapsed && (
            <div className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">
              Workspace
            </div>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.path;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.path)}
                aria-current={active ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-md text-left transition-colors duration-state-change ${
                  active
                    ? 'bg-primary-container text-on-primary-container border border-indigo-accent'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs">
          {!collapsed && (
            <div className="px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline">
              <div className="font-label text-label-sm text-on-surface-variant">Active Model</div>
              <div className="font-mono text-mono-sm text-on-surface truncate">
                Q4_FY26_SaaS_Model.fg
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => handleNav('/')}
            title={collapsed ? 'Landing Page' : undefined}
            className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label text-label-md transition-colors duration-state-change"
          >
            <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {!collapsed && <span>Landing Page</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="min-h-[64px] px-gutter-md lg:px-gutter-lg py-gutter-sm bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-md flex-wrap">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              className="lg:hidden w-9 h-9 rounded bg-surface-container border border-outline flex items-center justify-center text-on-surface shrink-0"
            >
              {mobileOpen ? (
                <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
            <h1 className="font-headline text-title-lg text-on-surface truncate">{title}</h1>
            {badge}
          </div>
          {headerRight && <div className="flex items-center gap-gutter-sm flex-wrap">{headerRight}</div>}
        </header>

        {/* Mobile Drawer Nav */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden bg-surface-container-low border-b border-outline px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.path;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`px-gutter-sm py-gutter-xs rounded text-left font-label text-label-md ${
                    active
                      ? 'bg-primary-container text-on-primary-container border border-indigo-accent'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="px-gutter-sm py-gutter-xs rounded text-left text-on-surface-variant hover:text-on-surface font-label text-label-md"
            >
              Landing Page
            </button>
          </nav>
        )}

        <main className="flex-1 flex flex-col min-w-0">{children}</main>
      </div>
    </div>
  );
}
