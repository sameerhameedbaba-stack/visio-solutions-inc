'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PencilLine } from 'lucide-react';
import { DeckShell } from '@/components/deck/DeckShell';
import {
  reportStorageKey,
  reportTitle,
  sanitizeReport,
  standardReport,
  tally,
  type ItemStatus,
  type ServiceReport,
} from '@/content/report';
import { ReportForm } from './ReportForm';
import { buildReportSlides } from './slides';

/**
 * The report to show: the one saved in this browser if there is one with
 * something on it, otherwise the standard service (every item done).
 */
function loadReport(): ServiceReport {
  try {
    const saved = window.localStorage.getItem(reportStorageKey);
    if (saved) {
      const report = sanitizeReport(JSON.parse(saved));
      const counts = tally(report);
      if (counts.done + counts.clear + counts.pending > 0) return report;
    }
  } catch {
    // Storage can be blocked (private windows, some file:// setups).
  }
  return standardReport();
}

function saveReport(report: ServiceReport) {
  try {
    window.localStorage.setItem(reportStorageKey, JSON.stringify(report));
  } catch {
    // Not fatal: changes just are not kept after the page closes.
  }
}

function clearHash() {
  try {
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname + window.location.search,
    );
  } catch {
    // Ignored on pages opened from disk that refuse history changes.
  }
}

/**
 * The /report post-sales deck. Opens straight on the slides. The small pencil
 * button in the top bar opens the checklist, where the technician can change
 * anything that does not apply to this customer; changes stay in this browser.
 */
export function ReportApp() {
  // The deck is rendered in the browser only, so the saved report can be read
  // up front and the first frame already shows the right slides.
  const [report, setReport] = useState<ServiceReport>(loadReport);
  const [mode, setMode] = useState<'present' | 'edit'>('present');

  useEffect(() => {
    saveReport(report);
  }, [report]);

  const onChange = useCallback((patch: Partial<ServiceReport>) => {
    setReport((current) => ({ ...current, ...patch }));
  }, []);

  const onStatus = useCallback((itemId: string, status: ItemStatus) => {
    setReport((current) => ({ ...current, statuses: { ...current.statuses, [itemId]: status } }));
  }, []);

  const onNewCustomer = useCallback(() => {
    if (!window.confirm('Start a new customer? This resets the report to the standard service.')) {
      return;
    }
    // Keep who is presenting and the support number; reset everything else.
    setReport((current) => ({
      ...standardReport(),
      technician: current.technician,
      supportPhone: current.supportPhone,
    }));
    window.scrollTo({ top: 0 });
  }, []);

  const onPresent = useCallback(() => {
    clearHash();
    setMode('present');
  }, []);

  const onEdit = useCallback(() => {
    clearHash();
    setMode('edit');
    window.scrollTo({ top: 0 });
  }, []);

  const slides = useMemo(() => buildReportSlides(report), [report]);

  if (mode === 'edit') {
    return (
      <ReportForm
        report={report}
        onChange={onChange}
        onStatus={onStatus}
        onPresent={onPresent}
        onNewCustomer={onNewCustomer}
      />
    );
  }

  return (
    <DeckShell
      title={reportTitle}
      label="Your service report"
      slides={slides}
      headerActions={
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit report"
          title="Edit report (for the technician)"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <PencilLine aria-hidden="true" className="h-5 w-5" />
        </button>
      }
    />
  );
}
