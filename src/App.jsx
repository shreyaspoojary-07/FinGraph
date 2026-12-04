import React, { useState, useEffect, useCallback } from 'react';
import { WorkbookProvider } from './context/WorkbookContext.jsx';
import LandingPage from './pages/LandingPage.jsx';
import SpreadsheetWorkspace from './pages/SpreadsheetWorkspace.jsx';
import DependencyGraph from './pages/DependencyGraph.jsx';
import FinancialAnalyticsDashboard from './pages/FinancialAnalyticsDashboard.jsx';
import WhatIfScenarioAnalysis from './pages/WhatIfScenarioAnalysis.jsx';
import PerformanceBenchmark from './pages/PerformanceBenchmark.jsx';

const VALID_ROUTES = new Set([
  '/',
  '/workspace',
  '/dependency-graph',
  '/analytics',
  '/scenarios',
  '/benchmark',
]);

function normalizePath(pathname) {
  if (!pathname || pathname === '/index.html') return '/';
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(cleaned) ? cleaned : '/';
}

export default function App() {
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path) => {
    const next = normalizePath(path);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  let page;
  switch (route) {
    case '/workspace':
      page = <SpreadsheetWorkspace navigate={navigate} />;
      break;
    case '/dependency-graph':
      page = <DependencyGraph navigate={navigate} />;
      break;
    case '/analytics':
      page = <FinancialAnalyticsDashboard navigate={navigate} />;
      break;
    case '/scenarios':
      page = <WhatIfScenarioAnalysis navigate={navigate} />;
      break;
    case '/benchmark':
      page = <PerformanceBenchmark navigate={navigate} />;
      break;
    case '/':
    default:
      page = <LandingPage navigate={navigate} />;
      break;
  }

  return <WorkbookProvider>{page}</WorkbookProvider>;
}
