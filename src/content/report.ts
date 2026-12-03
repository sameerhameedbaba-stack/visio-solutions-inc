/**
 * Content and rules for the /report post-sales deck: the service report a
 * technician fills in after the work, then presents to the customer.
 *
 * The slides follow the same areas as the /summary sales deck. The deck
 * opens straight on the slides with the standard service (every item done);
 * the technician can open the checklist to change any item that does not
 * apply to a customer. Wording is neutral ("Scanned and cleaned", not "Found
 * and removed") so a slide never claims a finding that was not made.
 */
import type { EmojiName } from '@/components/deck/parts';
import { deckBrand } from './summary';

export const reportTitle = `${deckBrand.full} — Your service report`;
export const reportDescription =
  'What we took care of for you: threats, performance, every entry point, protection and support.';

/** What happened to one checklist item. */
export type ItemStatus = 'done' | 'clear' | 'pending' | 'skip';

export const statusOptions: { value: ItemStatus; label: string; hint: string }[] = [
  { value: 'done', label: 'Done', hint: 'We did this today' },
  { value: 'clear', label: 'All clear', hint: 'Checked, nothing needed' },
  { value: 'pending', label: 'In progress', hint: 'Started or scheduled' },
  { value: 'skip', label: 'Not included', hint: 'Left off the report' },
];

/** Line icons for items with no fitting 3D picture (named security platforms). */
export type ItemIcon = 'firewall' | 'router' | 'mail-shield';

export interface ReportItem {
  id: string;
  /** What it is, as a noun ("Malware", "Wi-Fi"). */
  label: string;
  /** Shown when the item is done ("Found and removed", "Secured"). */
  doneText: string;
  /** Shown when checked and nothing was needed. */
  clearText: string;
  emoji?: EmojiName;
  icon?: ItemIcon;
}

export type SectionId = 'threats' | 'performance' | 'entry' | 'protection' | 'support';

export interface ReportSection {
  id: SectionId;
  /** Heading in the technician's checklist. */
  formTitle: string;
  /** Slide heading, split so the second part takes the brand gradient. */
  title: [string, string];
  /** Eyebrow on the slide. */
  eyebrow: string;
  /** One plain sentence under the slide heading. */
  lead: string;
  items: ReportItem[];
}

const checked = 'Checked — all clear';

export const reportSections: ReportSection[] = [
  {
    id: 'threats',
    formTitle: 'Threats removed and damage repaired',
    title: ['We removed the threats', 'and repaired the damage.'],
    eyebrow: 'Threat clean-up',
    lead: 'Here is what we checked and cleaned on your computer.',
    items: [
      {
        id: 'malware',
        label: 'Malware',
        doneText: 'Scanned and cleaned',
        clearText: checked,
        emoji: 'bug',
      },
      {
        id: 'spyware',
        label: 'Spyware',
        doneText: 'Scanned and cleaned',
        clearText: checked,
        emoji: 'detective',
      },
      {
        id: 'adware',
        label: 'Adware & pop-ups',
        doneText: 'Cleaned up',
        clearText: checked,
        emoji: 'warning',
      },
      {
        id: 'hijack',
        label: 'Browser hijacks',
        doneText: 'Checked and cleaned',
        clearText: checked,
        emoji: 'globe',
      },
      {
        id: 'os-repair',
        label: 'Operating system',
        doneText: 'Checked and repaired',
        clearText: 'Checked — no repair needed',
        emoji: 'tools',
      },
    ],
  },
  {
    id: 'performance',
    formTitle: 'Performance and setup',
    title: ['Faster, cleaner and', 'properly configured.'],
    eyebrow: 'Performance & setup',
    lead: 'Here is how we tuned up your computer for everyday use.',
    items: [
      {
        id: 'startup',
        label: 'Startup',
        doneText: 'Cleaned up',
        clearText: 'Checked — already quick',
        emoji: 'voltage',
      },
      {
        id: 'storage',
        label: 'Storage',
        doneText: 'Freed up',
        clearText: 'Checked — plenty of space',
        emoji: 'broom',
      },
      {
        id: 'updates',
        label: 'System & software updates',
        doneText: 'Installed',
        clearText: 'Checked — already up to date',
        emoji: 'sparkles',
      },
      {
        id: 'bloatware',
        label: 'Bloatware & junk files',
        doneText: 'Removed',
        clearText: checked,
        emoji: 'bubbles',
      },
      {
        id: 'software',
        label: 'Software setup',
        doneText: 'Set up',
        clearText: 'Checked — already set up',
        emoji: 'laptop',
      },
      {
        id: 'new-device',
        label: 'Device setup',
        doneText: 'Ready for safe daily use',
        clearText: 'Checked — already set up',
        emoji: 'rocket',
      },
    ],
  },
  {
    id: 'entry',
    formTitle: 'Every entry point',
    title: ['Not just the computer —', 'every entry point.'],
    eyebrow: 'Entry points',
    lead: 'Here is everything around your computer that we looked after.',
    items: [
      {
        id: 'wifi',
        label: 'Wi-Fi',
        doneText: 'Secured',
        clearText: 'Checked — already secure',
        emoji: 'antenna',
      },
      {
        id: 'email',
        label: 'Email',
        doneText: 'Protected',
        clearText: 'Checked — already protected',
        emoji: 'email',
      },
      {
        id: 'browser',
        label: 'Web browser',
        doneText: 'Secured',
        clearText: 'Checked — already secure',
        emoji: 'globe',
      },
      {
        id: 'cloud',
        label: 'Cloud & backup',
        doneText: 'Secured',
        clearText: 'Checked — already secure',
        emoji: 'cloud',
      },
      {
        id: 'identity',
        label: 'Identity',
        doneText: 'Protection set up',
        clearText: 'Checked — already protected',
        emoji: 'key',
      },
    ],
  },
  {
    id: 'protection',
    formTitle: 'Protection now active',
    title: ['Your protection is', 'switched on.'],
    eyebrow: 'Security suite',
    lead: 'Here is the protection now running for you.',
    items: [
      {
        id: 'antivirus',
        label: 'Antivirus (endpoint protection)',
        doneText: 'Installed and active',
        clearText: 'Checked — already active',
        emoji: 'shield',
      },
      {
        id: 'firewall',
        label: 'Firewall',
        doneText: 'Turned on',
        clearText: 'Checked — already on',
        emoji: 'locked',
      },
      {
        id: 'web-security',
        label: 'Email & web protection',
        doneText: 'Turned on',
        clearText: 'Checked — already on',
        emoji: 'check',
      },
      {
        id: 'sonicwall',
        label: 'SonicWall NSA firewall',
        doneText: 'Active',
        clearText: 'Checked — already active',
        icon: 'firewall',
      },
      {
        id: 'cisco',
        label: 'Cisco network security',
        doneText: 'Active',
        clearText: 'Checked — already active',
        icon: 'router',
      },
      {
        id: 'barracuda',
        label: 'Barracuda email & web security',
        doneText: 'Active',
        clearText: 'Checked — already active',
        icon: 'mail-shield',
      },
    ],
  },
  {
    id: 'support',
    formTitle: 'Support',
    title: ['Ongoing protection,', 'not a one-time fix.'],
    eyebrow: 'Your coverage',
    lead: 'Here is how your ongoing support works.',
    items: [
      {
        id: 'support',
        label: '24/7 expert support',
        doneText: 'Activated',
        clearText: 'Checked — already active',
        emoji: 'headphone',
      },
    ],
  },
];

export const allItems: ReportItem[] = reportSections.flatMap((section) => section.items);

/* -------------------------------------------------------------------------- */
/* Plans and dates                                                             */
/* -------------------------------------------------------------------------- */

export type PlanId = '' | '1-year' | '5-year' | 'lifetime';

export const plans: {
  id: Exclude<PlanId, ''>;
  name: string;
  tagline: string;
  years: number | null;
  emoji: EmojiName;
}[] = [
  {
    id: '1-year',
    name: '1-Year Protection',
    tagline: 'Start protected',
    years: 1,
    emoji: 'shield',
  },
  {
    id: '5-year',
    name: '5-Year Protection',
    tagline: 'Long-term peace of mind',
    years: 5,
    emoji: 'star',
  },
  {
    id: 'lifetime',
    name: 'Lifetime Protection',
    tagline: 'Permanent protection confidence',
    years: null,
    emoji: 'gem',
  },
];

export const planById = (id: PlanId) => plans.find((plan) => plan.id === id);

/** "2026-12-03" for a local date. */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "December 3, 2026", or '' for an invalid date. */
export function formatLongDate(iso: string): string {
  const date = parseIsoDate(iso);
  return date
    ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';
}

/**
 * When coverage ends: the start date plus the plan's years ("Lifetime" for the
 * lifetime plan, '' when there is no plan or no valid date). Feb 29 rolls to
 * Mar 1 in a non-leap year, as Date arithmetic does.
 */
export function coverageUntil(plan: PlanId, startIso: string): string {
  const details = planById(plan);
  if (!details) return '';
  if (details.years === null) return 'Lifetime';
  const start = parseIsoDate(startIso);
  if (!start) return '';
  const end = new Date(start);
  end.setFullYear(end.getFullYear() + details.years);
  return formatLongDate(toIsoDate(end));
}

/* -------------------------------------------------------------------------- */
/* The report the technician fills in                                          */
/* -------------------------------------------------------------------------- */

export interface ServiceReport {
  customerName: string;
  device: string;
  serviceDate: string;
  plan: PlanId;
  technician: string;
  supportPhone: string;
  notes: string;
  statuses: Record<string, ItemStatus>;
}

export const textLimits = {
  customerName: 80,
  device: 80,
  technician: 80,
  supportPhone: 40,
  notes: 600,
} as const;

export function emptyReport(today = new Date()): ServiceReport {
  return {
    customerName: '',
    device: '',
    serviceDate: toIsoDate(today),
    plan: '',
    technician: '',
    supportPhone: '',
    notes: '',
    statuses: Object.fromEntries(allItems.map((item) => [item.id, 'skip' as ItemStatus])),
  };
}

/** The standard service: every item done. What the deck shows by default. */
export function standardReport(today = new Date()): ServiceReport {
  return {
    ...emptyReport(today),
    statuses: Object.fromEntries(allItems.map((item) => [item.id, 'done' as ItemStatus])),
  };
}

const statusValues = new Set<ItemStatus>(['done', 'clear', 'pending', 'skip']);
const planValues = new Set<PlanId>(['', '1-year', '5-year', 'lifetime']);

const cleanText = (value: unknown, max: number) =>
  typeof value === 'string'
    ? value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').slice(0, max)
    : '';

/**
 * Rebuild a report from anything (saved browser data can be old or edited by
 * hand): unknown fields are dropped, text is bounded, statuses and plans must
 * be known values, and every item gets a status ("Not included" by default).
 */
export function sanitizeReport(input: unknown, today = new Date()): ServiceReport {
  const base = emptyReport(today);
  if (!input || typeof input !== 'object') return base;
  const raw = input as Record<string, unknown>;
  const statuses = { ...base.statuses };
  if (raw.statuses && typeof raw.statuses === 'object') {
    for (const [id, value] of Object.entries(raw.statuses as Record<string, unknown>)) {
      if (id in statuses && statusValues.has(value as ItemStatus)) {
        statuses[id] = value as ItemStatus;
      }
    }
  }
  const serviceDate =
    typeof raw.serviceDate === 'string' && parseIsoDate(raw.serviceDate)
      ? raw.serviceDate
      : base.serviceDate;
  return {
    customerName: cleanText(raw.customerName, textLimits.customerName),
    device: cleanText(raw.device, textLimits.device),
    serviceDate,
    plan: planValues.has(raw.plan as PlanId) ? (raw.plan as PlanId) : '',
    technician: cleanText(raw.technician, textLimits.technician),
    supportPhone: cleanText(raw.supportPhone, textLimits.supportPhone),
    notes: cleanText(raw.notes, textLimits.notes),
    statuses,
  };
}

/** Items of a section that appear on the slides (anything but "Not included"). */
export function shownItems(section: ReportSection, report: ServiceReport): ReportItem[] {
  return section.items.filter((item) => (report.statuses[item.id] ?? 'skip') !== 'skip');
}

export interface Tally {
  done: number;
  clear: number;
  pending: number;
}

export function tally(report: ServiceReport, items: ReportItem[] = allItems): Tally {
  const counts: Tally = { done: 0, clear: 0, pending: 0 };
  for (const item of items) {
    const status = report.statuses[item.id] ?? 'skip';
    if (status !== 'skip') counts[status] += 1;
  }
  return counts;
}

/**
 * The six parts of the customer's digital life from the summary deck (slide 4),
 * each lit by the checklist items that cover it. Derived, so the technician
 * never records the same thing twice.
 */
export const environmentAreas: { label: string; emoji: EmojiName; items: string[] }[] = [
  {
    label: 'Computer',
    emoji: 'laptop',
    items: [
      'malware',
      'spyware',
      'adware',
      'hijack',
      'os-repair',
      'startup',
      'storage',
      'updates',
      'bloatware',
      'software',
      'new-device',
      'antivirus',
      'firewall',
    ],
  },
  { label: 'Wi-Fi', emoji: 'antenna', items: ['wifi', 'sonicwall', 'cisco'] },
  { label: 'Email', emoji: 'email', items: ['email', 'web-security', 'barracuda'] },
  { label: 'Identity', emoji: 'key', items: ['identity'] },
  { label: 'Backup', emoji: 'cloud', items: ['cloud'] },
  { label: 'Expert', emoji: 'headphone', items: ['support'] },
];

/** An area is "covered" when any of its items is done or checked, "pending"
 *  when its only recorded items are in progress, and left off otherwise. */
export function areaStatus(
  area: (typeof environmentAreas)[number],
  report: ServiceReport,
): 'covered' | 'pending' | 'none' {
  const statuses = area.items.map((id) => report.statuses[id] ?? 'skip');
  if (statuses.some((status) => status === 'done' || status === 'clear')) return 'covered';
  if (statuses.includes('pending')) return 'pending';
  return 'none';
}

/* -------------------------------------------------------------------------- */
/* Support numbers and network protection                                      */
/* -------------------------------------------------------------------------- */

/** Support phone numbers shown on the last slide, in the order given. */
export const supportNumbers: { display: string; tel: string }[] = [
  { display: '1-866-666-6156', tel: '+18666666156' },
  { display: '1-800-482-6528', tel: '+18004826528' },
  { display: '1-805-666-2614', tel: '+18056662614' },
];

/** North American toll-free codes. Anything else (e.g. 805) is a normal line. */
const tollFreeCodes = new Set(['800', '833', '844', '855', '866', '877', '888']);

export function isTollFree(number: string): boolean {
  const digits = number.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return tollFreeCodes.has(digits.slice(0, 3));
}

/** Items that protect the whole home network rather than one computer. */
export const networkItemIds = ['firewall', 'sonicwall', 'cisco'];

/** True when network-level protection was done or checked for this customer. */
export function networkProtected(report: ServiceReport): boolean {
  return networkItemIds.some((id) => {
    const status = report.statuses[id] ?? 'skip';
    return status === 'done' || status === 'clear';
  });
}

/** localStorage key; the report never leaves this browser. */
export const reportStorageKey = 'visio-service-report-v1';
