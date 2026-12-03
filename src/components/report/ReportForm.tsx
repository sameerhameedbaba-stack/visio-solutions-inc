import { Clock3, Play, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { Emoji, Tick } from '@/components/deck/parts';
import {
  coverageUntil,
  plans,
  reportSections,
  statusOptions,
  tally,
  textLimits,
  type ItemStatus,
  type PlanId,
  type ServiceReport,
} from '@/content/report';
import { cn } from '@/lib/utils';

/*
 * The technician's checklist for the /report deck. Plain form controls
 * (radio groups, labelled inputs) so it works with a keyboard and screen
 * reader, in a calm layout a non-technical person can follow.
 */

const inputClass =
  'mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-[1rem] text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30';

const labelClass = 'block text-[0.95rem] font-bold text-slate-800';

const statusStyle: Record<ItemStatus, string> = {
  done: 'peer-checked:border-emerald-600 peer-checked:bg-emerald-50 peer-checked:text-emerald-800',
  clear: 'peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-800',
  pending: 'peer-checked:border-amber-600 peer-checked:bg-amber-50 peer-checked:text-amber-900',
  skip: 'peer-checked:border-slate-500 peer-checked:bg-slate-100 peer-checked:text-slate-800',
};

function StatusIcon({ status }: { status: ItemStatus }) {
  if (status === 'done') return <Tick className="h-4 w-4" />;
  if (status === 'clear')
    return <Search aria-hidden="true" className="h-4 w-4" strokeWidth={2.6} />;
  if (status === 'pending')
    return <Clock3 aria-hidden="true" className="h-4 w-4" strokeWidth={2.6} />;
  return null;
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {hint ? <span className="font-medium text-slate-600"> · {hint}</span> : null}
      </label>
      {children}
    </div>
  );
}

export function ReportForm({
  report,
  onChange,
  onStatus,
  onPresent,
  onNewCustomer,
}: {
  report: ServiceReport;
  onChange: (patch: Partial<ServiceReport>) => void;
  onStatus: (itemId: string, status: ItemStatus) => void;
  onPresent: () => void;
  onNewCustomer: () => void;
}) {
  const counts = tally(report);
  const recorded = counts.done + counts.clear + counts.pending;
  const until = coverageUntil(report.plan, report.serviceDate);

  return (
    <div className="min-h-dvh bg-[#f7f9fc] pb-36 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo idSuffix="report-form" />
          <p className="text-[0.95rem] font-bold text-slate-700">Service report</p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
        <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em] text-slate-900">
          Adjust this customer’s report
        </h1>
        <p className="mt-3 max-w-2xl text-[1.05rem] leading-relaxed text-slate-700">
          The presentation shows the standard service with every item done. Add the customer’s
          details and change anything that does not apply to them — items set to{' '}
          <strong className="text-slate-900">Not included</strong> are left off the slides. Then
          press <strong className="text-slate-900">Back to presentation</strong>.
        </p>
        <p className="mt-2 text-[0.92rem] font-medium text-slate-600">
          Saved only in this browser on this computer. “New customer” resets it to the standard
          service.
        </p>

        {/* Customer and service */}
        <section
          aria-labelledby="details-title"
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2 id="details-title" className="font-display text-xl font-extrabold text-slate-900">
            Customer and service
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="customerName" label="Customer name">
              <input
                id="customerName"
                className={inputClass}
                value={report.customerName}
                maxLength={textLimits.customerName}
                autoComplete="off"
                placeholder="e.g. Jane Smith"
                onChange={(event) => onChange({ customerName: event.target.value })}
              />
            </Field>
            <Field id="device" label="Device">
              <input
                id="device"
                className={inputClass}
                value={report.device}
                maxLength={textLimits.device}
                autoComplete="off"
                placeholder="e.g. HP laptop, Windows 11"
                onChange={(event) => onChange({ device: event.target.value })}
              />
            </Field>
            <Field id="serviceDate" label="Service date">
              <input
                id="serviceDate"
                type="date"
                className={inputClass}
                value={report.serviceDate}
                onChange={(event) => onChange({ serviceDate: event.target.value })}
              />
            </Field>
            <Field id="technician" label="Technician">
              <input
                id="technician"
                className={inputClass}
                value={report.technician}
                maxLength={textLimits.technician}
                autoComplete="off"
                placeholder="Your name"
                onChange={(event) => onChange({ technician: event.target.value })}
              />
            </Field>
            <Field id="supportPhone" label="Support phone" hint="optional, shown to the customer">
              <input
                id="supportPhone"
                type="tel"
                className={inputClass}
                value={report.supportPhone}
                maxLength={textLimits.supportPhone}
                autoComplete="off"
                onChange={(event) => onChange({ supportPhone: event.target.value })}
              />
            </Field>
            <Field
              id="securityCode"
              label="Customer security code"
              hint="optional, shown in the security notice"
            >
              <input
                id="securityCode"
                className={inputClass}
                value={report.securityCode}
                maxLength={textLimits.securityCode}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => onChange({ securityCode: event.target.value })}
              />
            </Field>
          </div>

          <fieldset className="mt-6">
            <legend className={labelClass}>Coverage plan</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-4">
              {[{ id: '' as PlanId, name: 'Not recorded' }, ...plans].map((plan) => (
                <label key={plan.id || 'none'} className="relative">
                  <input
                    type="radio"
                    name="plan"
                    value={plan.id}
                    checked={report.plan === plan.id}
                    onChange={() => onChange({ plan: plan.id })}
                    className="peer sr-only"
                  />
                  <span className="flex h-full cursor-pointer items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 text-[0.95rem] font-bold text-slate-700 transition hover:border-slate-400 peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-800 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-focus-visible:ring-offset-2">
                    {'emoji' in plan ? <Emoji name={plan.emoji} className="h-6 w-6" /> : null}
                    {plan.name}
                  </span>
                </label>
              ))}
            </div>
            {until ? (
              <p className="mt-2 text-[0.92rem] font-semibold text-slate-700">
                Covered until: <span className="text-slate-900">{until}</span>
              </p>
            ) : null}
          </fieldset>
        </section>

        {/* Checklist sections */}
        {reportSections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={`section-${section.id}`}
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id={`section-${section.id}`}
              className="font-display text-xl font-extrabold text-slate-900"
            >
              {section.formTitle}
            </h2>
            <p className="mt-1 text-[0.92rem] font-medium text-slate-600">{section.lead}</p>
            <div className="mt-4 divide-y divide-slate-100">
              {section.items.map((item) => {
                const current = report.statuses[item.id] ?? 'skip';
                return (
                  <fieldset
                    key={item.id}
                    className="grid gap-2 py-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                  >
                    <legend className="sr-only">{item.label}</legend>
                    <div aria-hidden="true" className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                        {item.emoji ? (
                          <Emoji name={item.emoji} className="h-7 w-7" />
                        ) : (
                          <ShieldCheck className="h-5 w-5 text-indigo-700" />
                        )}
                      </span>
                      <span className="text-[1.02rem] font-bold text-slate-900">{item.label}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-[repeat(4,8rem)]">
                      {statusOptions.map((option) => (
                        <label key={option.value} className="relative" title={option.hint}>
                          <input
                            type="radio"
                            name={`status-${item.id}`}
                            value={option.value}
                            checked={current === option.value}
                            onChange={() => onStatus(item.id, option.value)}
                            className="peer sr-only"
                          />
                          <span
                            className={cn(
                              'flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 text-[0.9rem] font-bold text-slate-700 transition hover:border-slate-400 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-focus-visible:ring-offset-2',
                              statusStyle[option.value],
                            )}
                          >
                            {current === option.value ? <StatusIcon status={option.value} /> : null}
                            {option.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          </section>
        ))}

        {/* Notes */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <Field id="notes" label="Notes for the customer" hint="optional, shown on the last slide">
            <textarea
              id="notes"
              rows={4}
              className={inputClass}
              value={report.notes}
              maxLength={textLimits.notes}
              placeholder="e.g. Your backup now runs every night at 2 am."
              onChange={(event) => onChange({ notes: event.target.value })}
            />
          </Field>
        </section>
      </main>

      {/* Action bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="text-[0.95rem] font-semibold text-slate-700" aria-live="polite">
            {recorded ? (
              <>
                <span className="text-emerald-800">{counts.done} done</span> ·{' '}
                <span className="text-blue-800">{counts.clear} all clear</span> ·{' '}
                <span className="text-amber-900">{counts.pending} in progress</span>
              </>
            ) : (
              'Mark at least one item to show the presentation.'
            )}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onNewCustomer}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-[0.98rem] font-bold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              New customer
            </button>
            <button
              type="button"
              onClick={onPresent}
              disabled={!recorded}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-blue-700 px-6 text-[0.98rem] font-bold text-white shadow-[0_12px_24px_-12px_rgb(29_78_216/0.8)] transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
            >
              <Play aria-hidden="true" className="h-4 w-4" />
              Back to presentation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
