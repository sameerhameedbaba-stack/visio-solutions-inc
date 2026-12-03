'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PencilLine } from 'lucide-react';
import { DeckShell } from '@/components/deck/DeckShell';
import {
  emptyReport,
  reportStorageKey,
  reportTitle,
  sanitizeReport,
  tally,
  type ItemStatus,
  type ServiceReport,
} from '@/content/report';
import { slideIndexFromHash } from '@/lib/deck-hash';
import { ReportForm } from './ReportForm';
import { buildReportSlides } from './slides';

function loadReport(): ServiceReport {
  try {
    const saved = window.localStorage.getItem(reportStorageKey);
    return saved ? sanitizeReport(JSON.parse(saved)) : emptyReport();
  } catch {
    // Storage can be blocked (private windows, some file:// setups): start fresh.
    return emptyReport();
  }
}

function saveReport(report: ServiceReport) {
  try {
    window.localStorage.setItem(reportStorageKey, JSON.stringify(report));
  } catch {
    // Not fatal: the report just is not kept after the page closes.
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
 * The /report post-sales deck: the technician fills in the checklist, then
 * presents slides built from it. The report stays in this browser only.
 */
export function ReportApp() {
  const [report, setReport] = useState<ServiceReport>(() => emptyReport());
  const [mode, setMode] = useState<'edit' | 'present'>('edit');
  const [ready, setReady] = useState(false);

  // Load the saved report; reopen the presentation if the address points at a slide.
  useEffect(() => {
    const saved = loadReport();
    setReport(saved);
    setReady(true);
    const counts = tally(saved);
    if (
      counts.done + counts.clear + counts.pending > 0 &&
      slideIndexFromHash(window.location.hash, 99) !== null
    ) {
      setMode('present');
    }
  }, []);

  // Save on every change, but only after the saved report has been loaded.
  useEffect(() => {
    if (ready) saveReport(report);
  }, [report, ready]);

  const onChange = useCallback((patch: Partial<ServiceReport>) => {
    setReport((current) => ({ ...current, ...patch }));
  }, []);

  const onStatus = useCallback((itemId: string, status: ItemStatus) => {
    setReport((current) => ({ ...current, statuses: { ...current.statuses, [itemId]: status } }));
  }, []);

  const onNewCustomer = useCallback(() => {
    if (!window.confirm('Clear this report and start a new customer?')) return;
    // Keep who is presenting and the support number; clear everything about the customer.
    setReport((current) => ({
      ...emptyReport(),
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
  }, []);

  const slides = useMemo(() => buildReportSlides(report), [report]);

  if (mode === 'present') {
    return (
      <DeckShell
        title={reportTitle}
        label="Your service report"
        slides={slides}
        headerActions={
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-[0.95rem] font-bold text-slate-800 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <PencilLine aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">Edit report</span>
            <span className="sr-only sm:hidden">Edit report</span>
          </button>
        }
      />
    );
  }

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
