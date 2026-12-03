import {
  BrickWall,
  Clock3,
  ShieldCheck,
  MailCheck,
  Phone,
  Router,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { company } from '@/content/company';
import {
  areaStatus,
  coverageUntil,
  environmentAreas,
  formatLongDate,
  networkProtected,
  planById,
  reportSections,
  shownItems,
  supportNumbers,
  tally,
  type ItemIcon,
  type ItemStatus,
  type ReportItem,
  type ReportSection,
  type ServiceReport,
} from '@/content/report';
import type { DeckSlide } from '@/components/deck/DeckShell';
import {
  Emoji,
  Eyebrow,
  Highlighted,
  IconTile,
  Spectrum,
  Tick,
  card,
  deckType,
  type EmojiName,
} from '@/components/deck/parts';
import styles from '@/components/deck/deck.module.css';
import { cn } from '@/lib/utils';

/*
 * Slides of the /report post-sales deck, built from the technician's report.
 * Each section slide covers one area of the service and lists only
 * the items recorded for this customer, each with an honest status in words.
 */

const icons: Record<ItemIcon, { icon: LucideIcon; gradient: string }> = {
  firewall: { icon: BrickWall, gradient: 'from-indigo-500 to-indigo-700' },
  router: { icon: Router, gradient: 'from-pink-500 to-fuchsia-700' },
  'mail-shield': { icon: MailCheck, gradient: 'from-blue-500 to-blue-700' },
};

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1240px] items-center px-5 py-7 sm:px-8 lg:px-12 short:py-4">
      {children}
    </div>
  );
}

/* ---- Small pieces --------------------------------------------------------- */

/** Status in words, with an icon and colour that agree with it. */
export function StatusPill({ status, item }: { status: ItemStatus; item: ReportItem }) {
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 py-0.5 pl-0.5 pr-3 text-[0.9rem] font-bold text-emerald-800 sm:whitespace-nowrap">
        <Tick className="h-5 w-5" />
        {item.doneText}
      </span>
    );
  }
  if (status === 'clear') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 py-0.5 pl-1 pr-3 text-[0.9rem] font-bold text-blue-800 sm:whitespace-nowrap">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-700 text-white">
          <Search aria-hidden="true" className="h-3 w-3" strokeWidth={3} />
        </span>
        {item.clearText}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 py-0.5 pl-1 pr-3 text-[0.9rem] font-bold text-amber-900 sm:whitespace-nowrap">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-700 text-white">
        <Clock3 aria-hidden="true" className="h-3 w-3" strokeWidth={3} />
      </span>
      In progress
    </span>
  );
}

function ItemPicture({ item, className }: { item: ReportItem; className?: string }) {
  if (item.icon) {
    const { icon, gradient } = icons[item.icon];
    return (
      <IconTile
        icon={icon}
        gradient={gradient}
        className={cn('h-12 w-12 rounded-2xl', className)}
        iconClassName="h-6 w-6"
      />
    );
  }
  return (
    <span
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50',
        className,
      )}
    >
      {item.emoji ? <Emoji name={item.emoji} className="h-9 w-9" /> : null}
    </span>
  );
}

function ItemCard({ item, status }: { item: ReportItem; status: ItemStatus }) {
  return (
    <li
      data-a
      className={cn(
        card,
        'flex items-center gap-3.5 px-4 py-3 short:py-2.5',
        status === 'done' && 'border-emerald-200',
        status === 'pending' && 'border-amber-200',
      )}
    >
      <ItemPicture item={item} />
      <div className="min-w-0">
        <h3 className="text-[1.08rem] font-extrabold leading-tight text-slate-900">{item.label}</h3>
        <div className="mt-1.5">
          <StatusPill status={status} item={item} />
        </div>
      </div>
    </li>
  );
}

/**
 * One plain sentence under a slide's items: either everything on the slide is
 * taken care of, or what is done and what is still in progress.
 */
function StatusLine({ report, items }: { report: ServiceReport; items: ReportItem[] }) {
  const counts = tally(report, items);
  const handled = counts.done + counts.clear;
  if (!counts.pending) {
    return (
      <p
        data-a
        className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 py-1.5 pl-1.5 pr-4 text-[1rem] font-bold text-emerald-800 short:mt-3"
      >
        <Tick className="h-6 w-6" />
        Everything on this slide is taken care of.
      </p>
    );
  }
  return (
    <p
      data-a
      className="mt-5 inline-flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 py-1.5 pl-1.5 pr-4 text-[1rem] font-bold text-amber-900 short:mt-3"
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-700 text-white">
        <Clock3 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
      <span>
        {handled ? `${handled} taken care of · ` : ''}
        {counts.pending} still in progress — we’ll let you know when it’s finished.
      </span>
    </p>
  );
}

/* ---- 1. Cover ------------------------------------------------------------- */

/** Names of the areas, as listed on the cover. */
const coverLabels: Record<string, string> = {
  threats: 'Threat clean-up',
  performance: 'Performance & setup',
  entry: 'Every entry point',
  protection: 'Security suite',
  support: '24/7 expert support',
};

function CoverSlide({ report }: { report: ServiceReport }) {
  const plan = planById(report.plan);
  const until = coverageUntil(report.plan, report.serviceDate);
  const details = [
    { term: 'Customer', value: report.customerName },
    { term: 'Device', value: report.device },
    { term: 'Service date', value: formatLongDate(report.serviceDate) },
    { term: 'Plan', value: plan?.name ?? '' },
    { term: 'Covered until', value: until },
    { term: 'Technician', value: report.technician },
  ].filter((detail) => detail.value);
  const areas = reportSections.flatMap((section) => {
    const items = shownItems(section, report);
    if (!items.length) return [];
    const label =
      section.id === 'protection' && networkProtected(report)
        ? 'Whole-network protection'
        : coverLabels[section.id];
    const pending = items.some((item) => report.statuses[item.id] === 'pending');
    return [{ id: section.id, label, pending }];
  });
  return (
    <Frame>
      <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div>
          <Eyebrow tone="good">Your service report</Eyebrow>
          <h2 data-a className={deckType.h1}>
            Here’s what we took care of <Spectrum>for you.</Spectrum>
          </h2>
          <p data-a className={deckType.lead}>
            The next slides go through each area, one by one.
          </p>
          {details.length ? (
            <dl
              data-a
              className="mt-6 grid max-w-[36rem] grid-cols-1 gap-x-6 gap-y-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:grid-cols-2 short:mt-4 short:py-3"
            >
              {details.map(({ term, value }) => (
                <div key={term}>
                  <dt className="text-[0.78rem] font-bold uppercase tracking-[0.1em] text-slate-600">
                    {term}
                  </dt>
                  <dd className="text-[1.02rem] font-bold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <div className="relative mx-auto flex w-full max-w-[28rem] flex-col items-center">
          <div aria-hidden="true" className="relative w-[min(60%,30vh)]">
            <div
              className={cn(
                'absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgb(110_231_183/0.55),transparent)]',
                styles.pulse,
              )}
            />
            <div data-a>
              <div className={styles.float}>
                <Emoji
                  name="shield"
                  className="w-full drop-shadow-[0_18px_28px_rgb(37_99_235/0.35)]"
                />
              </div>
            </div>
            <Emoji name="check" className="absolute -bottom-[4%] -right-[6%] w-[38%]" />
          </div>
          <div data-a className={cn(card, 'mt-6 w-full px-5 py-4 short:mt-4 short:py-3')}>
            <h3 className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-slate-600">
              What we took care of
            </h3>
            <ul className="mt-3 grid gap-2.5 short:gap-1.5">
              {areas.map((area) => (
                <li
                  key={area.id}
                  className="flex items-center gap-3 text-[1.08rem] font-bold text-slate-900"
                >
                  {area.pending ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-700 text-white">
                      <Clock3 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  ) : (
                    <Tick className="h-6 w-6" />
                  )}
                  <span>{area.label}</span>
                  {area.pending ? (
                    <span className="ml-auto whitespace-nowrap text-[0.85rem] font-bold text-amber-900">
                      Partly in progress
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ---- 2–5. Section slides -------------------------------------------------- */

/** The home network inside a protected boundary: not just this computer. */
function NetworkVisual() {
  const devices: { emoji: EmojiName; label: string; left: number; top: number }[] = [
    { emoji: 'laptop', label: 'This computer', left: 17, top: 27 },
    { emoji: 'desktop', label: 'Other computers', left: 83, top: 27 },
    { emoji: 'phone', label: 'Phones & tablets', left: 17, top: 76 },
    { emoji: 'tv', label: 'Smart TV & devices', left: 83, top: 76 },
  ];
  return (
    <figure
      data-a
      className="relative mt-7 aspect-[16/10] w-full max-w-[min(100%,30rem,calc(34vh*1.6))] rounded-[1.75rem] border-2 border-dashed border-emerald-500 bg-emerald-50/80 short:mt-4"
    >
      <figcaption className="absolute -top-3.5 left-5 z-10 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-[0.8rem] font-bold text-white shadow">
        <ShieldCheck aria-hidden="true" className="h-4 w-4" />
        Protected network
      </figcaption>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        {devices.map((device) => (
          <line
            key={device.label}
            x1="50"
            y1="46"
            x2={device.left}
            y2={device.top}
            stroke="rgb(16 185 129 / 0.75)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            className={styles.flow}
          />
        ))}
      </svg>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[46%] flex w-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      >
        <div className="relative w-[78%]">
          <Emoji name="house" className="w-full drop-shadow-[0_12px_18px_rgb(15_23_42/0.2)]" />
          <Emoji name="shield" className="absolute -bottom-[6%] -right-[16%] w-[48%]" />
        </div>
        <span className="mt-1 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-[0.78rem] font-bold text-slate-900 shadow-sm">
          Your home network
        </span>
      </div>
      <ul aria-label="Covered on your network">
        {devices.map((device) => (
          <li
            key={device.label}
            className="absolute flex w-[7rem] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center"
            style={{ left: `${device.left}%`, top: `${device.top}%` }}
          >
            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-[0_10px_20px_-12px_rgb(15_23_42/0.5)] short:h-10 short:w-10">
              <Emoji name={device.emoji} className="h-9 w-9 short:h-7 short:w-7" />
              <span className="absolute -bottom-1.5 -right-1.5">
                <Tick className="h-5 w-5 ring-2 ring-white" />
              </span>
            </span>
            <span className="text-[0.78rem] font-bold leading-tight text-slate-900">
              {device.label}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Slide 5 when network protection is on: the whole network, not one computer. */
function NetworkProtectionSlide({
  section,
  report,
}: {
  section: ReportSection;
  report: ServiceReport;
}) {
  const items = shownItems(section, report);
  return (
    <Frame>
      <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
        <div>
          <Eyebrow tone="good">{section.eyebrow}</Eyebrow>
          <h2 data-a className={deckType.h2}>
            Your protection is on — <Spectrum>for your whole network.</Spectrum>
          </h2>
          <p data-a className={cn(deckType.lead, 'short:mt-3')}>
            Not just this computer: your Wi-Fi network and the devices connected to it are covered
            too.
          </p>
          <NetworkVisual />
        </div>
        <div>
          <ul aria-label={section.eyebrow} className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} status={report.statuses[item.id] ?? 'skip'} />
            ))}
          </ul>
          <StatusLine report={report} items={items} />
        </div>
      </div>
    </Frame>
  );
}

function SectionSlide({ section, report }: { section: ReportSection; report: ServiceReport }) {
  if (section.id === 'protection' && networkProtected(report)) {
    return <NetworkProtectionSlide section={section} report={report} />;
  }
  const items = shownItems(section, report);
  return (
    <Frame>
      <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[0.9fr_1.3fr] lg:gap-12">
        <div>
          <Eyebrow tone="good">{section.eyebrow}</Eyebrow>
          <h2 data-a className={deckType.h2}>
            {section.title[0]} <Spectrum>{section.title[1]}</Spectrum>
          </h2>
          <p data-a className={deckType.lead}>
            {section.lead}
          </p>
          <StatusLine report={report} items={items} />
        </div>
        <ul
          aria-label={section.eyebrow}
          className={cn('grid gap-3', items.length > 3 && 'sm:grid-cols-2')}
        >
          {items.map((item) => (
            <ItemCard key={item.id} item={item} status={report.statuses[item.id] ?? 'skip'} />
          ))}
        </ul>
      </div>
    </Frame>
  );
}

/* ---- 6. The whole environment --------------------------------------------- */

function EnvironmentSlide({ report }: { report: ServiceReport }) {
  const areas = environmentAreas
    .map((area) => ({ ...area, status: areaStatus(area, report) }))
    .filter((area) => area.status !== 'none');
  return (
    <Frame>
      <div className="flex w-full flex-col items-center text-center">
        <Eyebrow tone="good">The big picture</Eyebrow>
        <h2 data-a className={deckType.h2}>
          Your digital life, <Spectrum>looked after as one system.</Spectrum>
        </h2>
        <p data-a className={cn(deckType.lead, 'mx-auto max-w-[44rem] short:mt-3')}>
          Here is where each part of your digital life now stands.
        </p>
        <div className="relative mt-6 w-full max-w-[min(100%,54rem,92vh)] short:mt-3">
          <div className="relative aspect-[10/7.4] sm:aspect-[10/3.6]">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="report-dome-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#D1FAE5" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#ECFDF5" stopOpacity="0.4" />
                </linearGradient>
                <linearGradient id="report-dome-stroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#059669" />
                  <stop offset="0.5" stopColor="#2563EB" />
                  <stop offset="1" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <path d="M2 100 C2 30 24 2 50 2 C76 2 98 30 98 100 Z" fill="url(#report-dome-fill)" />
              <path
                d="M2 100 C2 30 24 2 50 2 C76 2 98 30 98 100"
                fill="none"
                stroke="url(#report-dome-stroke)"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-0.5 rounded bg-slate-300"
            />
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-[22%] w-[15%] -translate-x-1/2 -translate-y-1/2 sm:w-[9%]"
            >
              <div data-a>
                <Emoji
                  name="shield"
                  className="w-full drop-shadow-[0_14px_22px_rgb(5_150_105/0.35)]"
                />
              </div>
            </div>
            <ul
              aria-label="Your digital life"
              className={cn(
                'absolute inset-x-[7%] bottom-[5%] grid grid-cols-3 gap-y-3 sm:inset-x-[8%]',
                areas.length > 3 ? 'sm:grid-cols-6' : 'sm:grid-cols-3',
              )}
            >
              {areas.map((area) => (
                <li data-a key={area.label} className="flex flex-col items-center gap-1.5">
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-[0_12px_24px_-14px_rgb(15_23_42/0.45)] short:h-12 short:w-12">
                    <Emoji name={area.emoji} className="h-10 w-10 short:h-9 short:w-9" />
                    <span className="absolute -bottom-1.5 -right-1.5">
                      {area.status === 'covered' ? (
                        <Tick className="h-6 w-6 ring-2 ring-white" />
                      ) : (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-700 text-white ring-2 ring-white">
                          <Clock3 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}
                    </span>
                  </span>
                  <span className="text-sm font-bold text-slate-900">{area.label}</span>
                  <span
                    className={cn(
                      '-mt-1 text-xs font-bold uppercase tracking-wide',
                      area.status === 'covered' ? 'text-emerald-700' : 'text-amber-800',
                    )}
                  >
                    {area.status === 'covered' ? 'Covered' : 'In progress'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ---- 7. Coverage and support ---------------------------------------------- */

const supportSection = reportSections.find((section) => section.id === 'support');

const coverageBenefits: { emoji: EmojiName; text: string }[] = [
  { emoji: 'headphone', text: 'Real experts, available 24/7' },
  { emoji: 'shield', text: 'Protection stays on for your whole term' },
  { emoji: 'telephone', text: 'Call us once a month for a check-up' },
];

function CoverageSlide({ report }: { report: ServiceReport }) {
  const plan = planById(report.plan);
  const until = coverageUntil(report.plan, report.serviceDate);
  const supportItems = supportSection ? shownItems(supportSection, report) : [];
  return (
    <Frame>
      <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <Eyebrow tone="good">Your coverage</Eyebrow>
          <h2 data-a className={deckType.h2}>
            Ongoing protection, <Spectrum>not a one-time fix.</Spectrum>
          </h2>
          {supportSection ? (
            <p data-a className={deckType.lead}>
              {supportSection.lead}
            </p>
          ) : null}
          {supportItems.length ? (
            <ul className="mt-5 grid gap-3">
              {supportItems.map((item) => (
                <ItemCard key={item.id} item={item} status={report.statuses[item.id] ?? 'skip'} />
              ))}
            </ul>
          ) : null}
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <div data-a>
            {plan ? (
              <Highlighted innerClassName="p-4 sm:p-6 short:py-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50">
                    <Emoji name={plan.emoji} className="h-12 w-12" />
                  </span>
                  <div>
                    <h3 className="font-display text-[1.6rem] font-extrabold leading-tight text-slate-900">
                      {plan.name}
                    </h3>
                    <p className="text-[1.02rem] font-bold text-blue-700">{plan.tagline}</p>
                  </div>
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-4 short:mt-3">
                  <div>
                    <dt className="text-[0.78rem] font-bold uppercase tracking-[0.1em] text-slate-600">
                      Active from
                    </dt>
                    <dd className="text-[1.05rem] font-bold text-slate-900">
                      {formatLongDate(report.serviceDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.78rem] font-bold uppercase tracking-[0.1em] text-slate-600">
                      Covered until
                    </dt>
                    <dd className="text-[1.05rem] font-bold text-slate-900">{until}</dd>
                  </div>
                </dl>
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-[0.95rem] font-bold text-emerald-800 short:mt-3">
                  <Tick className="h-5 w-5" />
                  Unlimited support during active coverage
                </p>
              </Highlighted>
            ) : (
              <Highlighted innerClassName="p-4 sm:p-6 short:py-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50">
                    <Emoji name="shield" className="h-12 w-12" />
                  </span>
                  <div>
                    <h3 className="font-display text-[1.6rem] font-extrabold leading-tight text-slate-900">
                      Your protection plan is active
                    </h3>
                    <p className="text-[1.02rem] font-bold text-blue-700">
                      For the full term you chose
                    </p>
                  </div>
                </div>
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-[0.95rem] font-bold text-emerald-800 short:mt-3">
                  <Tick className="h-5 w-5" />
                  Unlimited support during active coverage
                </p>
              </Highlighted>
            )}
          </div>

          <div data-a className={cn(card, 'p-4 sm:p-6 short:py-4')}>
            <h3 className="font-display text-xl font-extrabold text-slate-900">
              What this means for you
            </h3>
            <ul className="mt-3 grid gap-2.5 short:gap-1.5">
              {coverageBenefits.map(({ emoji, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-3 text-[1.05rem] font-bold text-slate-900"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                    <Emoji name={emoji} className="h-7 w-7" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ---- 8. Staying safe ----------------------------------------------------- */

function StayingSafeSlide({ report }: { report: ServiceReport }) {
  const code = report.securityCode.trim();
  return (
    <Frame>
      <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
        <div className="min-w-0">
          <Eyebrow>Stay protected</Eyebrow>
          <h2 data-a className={deckType.h2}>
            Staying safe, <Spectrum>staying in touch.</Spectrum>
          </h2>

          <div
            data-a
            className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-3 short:mt-3 short:py-2"
          >
            <Emoji name="telephone" className="h-10 w-10 shrink-0" />
            <p className="leading-tight">
              <span className="block text-[0.78rem] font-extrabold uppercase tracking-[0.14em] text-amber-900">
                Very important
              </span>
              <span className="block font-display text-[1.25rem] font-extrabold text-slate-900">
                Call us once a month for a check-up.
              </span>
            </p>
          </div>

          <div data-a className={cn(card, 'mt-4 p-4 sm:p-5 short:mt-3 short:py-3')}>
            <h3 className="flex items-center gap-3 font-display text-[1.2rem] font-extrabold text-slate-900">
              <span aria-hidden="true">📞</span>
              Toll-Free Support Numbers
            </h3>
            <ul className="mt-2.5 grid gap-2 short:gap-1.5">
              {supportNumbers.map((number) => (
                <li key={number.tel}>
                  <a
                    href={`tel:${number.tel}`}
                    className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 transition hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-4"
                  >
                    <Phone aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-700" />
                    <span className="whitespace-nowrap font-display text-[1.25rem] font-extrabold tabular-nums tracking-tight text-slate-900 sm:text-[1.4rem] short:text-[1.25rem]">
                      {number.display}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 break-words text-[0.95rem] font-semibold text-slate-700">
              Or email <span className="font-bold text-slate-900">{company.email}</span>
              {report.supportPhone ? (
                <>
                  {' '}
                  · <span className="font-bold text-slate-900">{report.supportPhone}</span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <section
            data-a
            aria-labelledby="security-notice-title"
            className="rounded-[1.6rem] border-2 border-red-300 bg-white p-5 shadow-[0_24px_50px_-30px_rgb(220_38_38/0.55)] sm:p-6 short:py-4"
          >
            <h3
              id="security-notice-title"
              className="flex items-center gap-3 font-display text-[1.3rem] font-extrabold text-red-800"
            >
              <Emoji name="locked" className="h-9 w-9 shrink-0" />
              Important Security Notice
            </h3>
            <div className="mt-3 space-y-2.5 text-[1rem] leading-relaxed text-slate-800 short:space-y-1.5 short:text-[0.95rem] short:leading-snug">
              <p>
                To ensure your safety, we assign each customer a{' '}
                <strong className="text-slate-900">Unique Security Code</strong>.
              </p>
              {code ? (
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                  <span className="text-[0.85rem] font-bold uppercase tracking-[0.1em] text-red-800">
                    Your security code
                  </span>
                  <span className="break-all font-mono text-[1.4rem] font-extrabold tracking-[0.12em] text-slate-900">
                    {code}
                  </span>
                </p>
              ) : null}
              <p>
                If anyone contacts you regarding your computer or service,{' '}
                <strong className="text-slate-900">ask for this code</strong>. If they cannot
                provide it, <strong className="text-slate-900">do not share any information</strong>{' '}
                and end the call.
              </p>
              <p>
                Only our verified technicians will have your security code. This confirms you’re
                speaking with the correct and trusted team.
              </p>
            </div>
          </section>

          {report.notes.trim() ? (
            <figure data-a className={cn(card, 'p-5 short:py-3')}>
              <figcaption className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-blue-700">
                Notes from your technician{report.technician ? ` · ${report.technician}` : ''}
              </figcaption>
              <p className="mt-1.5 whitespace-pre-line text-[1rem] leading-relaxed text-slate-800">
                {report.notes.trim()}
              </p>
            </figure>
          ) : null}
        </div>
      </div>
    </Frame>
  );
}

/* ---- 9. Thank you --------------------------------------------------------- */

function ThankYouSlide({ report }: { report: ServiceReport }) {
  const firstName = report.customerName.trim().split(/\s+/)[0] ?? '';
  const firstNumber = supportNumbers[0]?.display;
  return (
    <Frame>
      <div className="flex w-full flex-col items-center text-center">
        <div data-a aria-hidden="true" className="w-[min(34vw,22vh,11rem)]">
          <div className={styles.float}>
            <Emoji
              name="handshake"
              className="w-full drop-shadow-[0_20px_30px_rgb(15_23_42/0.18)]"
            />
          </div>
        </div>
        <h2 data-a className={cn(deckType.h1, 'mx-auto max-w-[52rem]')}>
          Thank you{firstName ? `, ${firstName},` : ''}{' '}
          <Spectrum>for choosing Visio Solutions.</Spectrum>
        </h2>
        <p data-a className={cn(deckType.lead, 'mx-auto max-w-[40rem]')}>
          We’re here whenever you need us.
        </p>
        <p
          data-a
          className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-[1rem] font-bold text-slate-800 shadow-sm short:mt-5"
        >
          {firstNumber ? (
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Phone aria-hidden="true" className="h-4 w-4 text-emerald-700" />
              {firstNumber}
            </span>
          ) : null}
          <span className="break-all">{company.email}</span>
        </p>
      </div>
    </Frame>
  );
}

/* ---- Assembling the deck -------------------------------------------------- */

const sectionGlow: Record<string, readonly [string, string, string]> = {
  threats: ['#10B981', '#2563EB', '#E11D48'],
  performance: ['#06B6D4', '#10B981', '#2563EB'],
  entry: ['#2563EB', '#7C3AED', '#06B6D4'],
  protection: ['#7C3AED', '#2563EB', '#10B981'],
};

const sectionNotes: Record<string, string> = {
  threats:
    'Walk through each item and say what you found. If nothing was found, say so — “checked and all clear” builds trust.',
  performance:
    'Show the difference: open something that used to be slow. Mention anything still in progress and when it will finish.',
  entry:
    'Explain that protection covers everything the computer connects to, not just the computer — then go through each one.',
  protection:
    'Name what is now running on their devices. Only the protection listed here is active — do not add anything that is not on this slide.',
};

/**
 * The slides for one report. Sections with nothing recorded are left out, so
 * the customer only sees what was actually done for them.
 */
export function buildReportSlides(report: ServiceReport): DeckSlide[] {
  const slides: DeckSlide[] = [
    {
      id: 'cover',
      label: 'Your service report',
      note: 'Greet them, confirm the device and the plan, then explain that each slide covers one area and what we took care of. If anything on these slides was not done for this customer, use the pencil button to change it first.',
      glow: ['#10B981', '#2563EB', '#7C3AED'],
      render: () => <CoverSlide report={report} />,
    },
  ];
  for (const section of reportSections) {
    if (section.id === 'support') continue;
    if (!shownItems(section, report).length) continue;
    slides.push({
      id: section.id,
      label: section.eyebrow,
      note: sectionNotes[section.id] ?? '',
      glow: sectionGlow[section.id] ?? ['#2563EB', '#7C3AED', '#10B981'],
      render: () => <SectionSlide section={section} report={report} />,
    });
  }
  if (environmentAreas.some((area) => areaStatus(area, report) !== 'none')) {
    slides.push({
      id: 'environment',
      label: 'The big picture',
      note: 'Tie it together: the computer and everything around it. Anything marked “In progress” — say what happens next.',
      glow: ['#10B981', '#7C3AED', '#2563EB'],
      render: () => <EnvironmentSlide report={report} />,
    });
  }
  slides.push(
    {
      id: 'coverage',
      label: 'Your coverage',
      note: 'Confirm the plan and the dates, and make sure they know how to reach support.',
      glow: ['#2563EB', '#10B981', '#DB2777'],
      render: () => <CoverageSlide report={report} />,
    },
    {
      id: 'stay-safe',
      label: 'Stay protected',
      note: 'Stress the monthly check-up call. Read the security notice together and make sure they know their security code. Then read any technician notes.',
      glow: ['#F59E0B', '#DC2626', '#2563EB'],
      render: () => <StayingSafeSlide report={report} />,
    },
    {
      id: 'thanks',
      label: 'Thank you',
      note: 'Thank them, ask if they have any questions, and remind them to call once a month.',
      glow: ['#DB2777', '#7C3AED', '#2563EB'],
      render: () => <ThankYouSlide report={report} />,
    },
  );
  return slides;
}
