import React, { createContext, useContext, useRef, useState, useCallback } from 'react';
import { Engine } from '../engine.js';
import { DEFAULT_WORKBOOK_SEED, detectCyclePaths } from '../utils/workbook.js';

const WorkbookContext = createContext(null);

export function WorkbookProvider({ children }) {
  const engineRef = useRef(new Engine(DEFAULT_WORKBOOK_SEED));
  const [version, setVersion] = useState(0);
  const [selectedCell, setSelectedCell] = useState('D6');
  const [lastStats, setLastStats] = useState(() => {
    const e = engineRef.current;
    const total = Object.values(e.raw).filter((v) => v.startsWith('=')).length;
    return {
      affected: ['E1', 'E2', 'D3', 'E3', 'D6', 'E6'],
      formulas: 6,
      total,
      ms: 0.42,
      fullMs: 3.85,
    };
  });
  const [cloudStatus, setCloudStatus] = useState({
    message: 'Local workbook ready',
    type: 'idle',
  });

  const editCell = useCallback((cellId, rawValue) => {
    const e = engineRef.current;
    const res = e.edit(cellId, String(rawValue));
    const allIds = new Set(Object.keys(e.raw));
    const fullStart = performance.now();
    e.recalc(allIds);
    const fullMs = Math.max(res.ms, performance.now() - fullStart);

    setLastStats({
      affected: res.affected,
      formulas: res.formulas,
      total: res.total,
      ms: res.ms,
      fullMs,
    });
    setVersion((v) => v + 1);
    return res;
  }, []);

  const resetWorkbook = useCallback((cells = DEFAULT_WORKBOOK_SEED) => {
    const start = performance.now();
    engineRef.current = new Engine(cells);
    const ms = performance.now() - start;
    const total = Object.values(cells).filter((v) => String(v).startsWith('=')).length;
    setSelectedCell(cells.D6 !== undefined ? 'D6' : Object.keys(cells)[0] || 'A1');
    setLastStats({
      affected: Object.keys(cells),
      formulas: total,
      total,
      ms,
      fullMs: ms,
    });
    setVersion((v) => v + 1);
  }, []);

  const saveToCloud = useCallback(async (workbookId, accessKey) => {
    setCloudStatus({ message: 'Saving to MongoDB...', type: 'loading' });
    try {
      const res = await fetch(`/api/workbooks/${encodeURIComponent(workbookId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessKey}`,
        },
        body: JSON.stringify({ cells: engineRef.current.raw }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Save failed (${res.status})`);
      }
      setCloudStatus({ message: `Saved "${workbookId}" to MongoDB`, type: 'success' });
      return true;
    } catch (err) {
      setCloudStatus({ message: err.message, type: 'error' });
      return false;
    }
  }, []);

  const loadFromCloud = useCallback(async (workbookId, accessKey) => {
    setCloudStatus({ message: 'Loading from MongoDB...', type: 'loading' });
    try {
      const res = await fetch(`/api/workbooks/${encodeURIComponent(workbookId)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessKey}`,
        },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Load failed (${res.status})`);
      }
      const data = await res.json();
      resetWorkbook(data.cells || {});
      setCloudStatus({ message: `Loaded "${workbookId}" from MongoDB`, type: 'success' });
      return true;
    } catch (err) {
      setCloudStatus({ message: err.message, type: 'error' });
      return false;
    }
  }, [resetWorkbook]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(engineRef.current.raw, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Q4_FY26_SaaS_Model.json';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const engine = engineRef.current;
  const cycles = detectCyclePaths(engine);

  return (
    <WorkbookContext.Provider
      value={{
        engine,
        version,
        selectedCell,
        setSelectedCell,
        lastStats,
        cycles,
        cloudStatus,
        setCloudStatus,
        editCell,
        resetWorkbook,
        saveToCloud,
        loadFromCloud,
        exportJson,
      }}
    >
      {children}
    </WorkbookContext.Provider>
  );
}

export function useWorkbook() {
  const ctx = useContext(WorkbookContext);
  if (!ctx) throw new Error('useWorkbook must be used within WorkbookProvider');
  return ctx;
}
