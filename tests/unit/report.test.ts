import { describe, expect, it } from 'vitest';
import { emojiNames } from '@/components/deck/parts';
import {
  allItems,
  areaStatus,
  coverageUntil,
  emptyReport,
  environmentAreas,
  formatLongDate,
  networkProtected,
  reportSections,
  sanitizeReport,
  standardReport,
  shownItems,
  statusOptions,
  supportNumbers,
  tally,
  toIsoDate,
  type ServiceReport,
} from '@/content/report';

const today = new Date(2026, 11, 3); // December 3, 2026

function reportWith(statuses: ServiceReport['statuses'], extra: Partial<ServiceReport> = {}) {
  const base = emptyReport(today);
  return { ...base, ...extra, statuses: { ...base.statuses, ...statuses } };
}

describe('report checklist', () => {
  it('gives every item a unique id, a picture and both status texts', () => {
    const ids = allItems.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of allItems) {
      expect(item.emoji ?? item.icon, item.id).toBeTruthy();
      if (item.emoji) expect(emojiNames).toContain(item.emoji);
      expect(item.doneText.length).toBeGreaterThan(0);
      expect(item.clearText.length).toBeGreaterThan(0);
    }
  });

  it('gives every section a plain one-line lead, with no slide references', () => {
    for (const section of reportSections) {
      expect(section.lead.length).toBeGreaterThan(10);
      expect(section.lead).not.toMatch(/slide|summary|promise/i);
    }
  });

  it('offers honest choices, including leaving an item off the report', () => {
    expect(statusOptions.map((option) => option.label)).toEqual([
      'Done',
      'All clear',
      'In progress',
      'Not included',
    ]);
  });
});

describe('a new report', () => {
  it('starts with every item "Not included", so nothing shows until it is marked', () => {
    const report = emptyReport(today);
    expect(Object.values(report.statuses).every((status) => status === 'skip')).toBe(true);
    expect(tally(report)).toEqual({ done: 0, clear: 0, pending: 0 });
    for (const section of reportSections) {
      expect(shownItems(section, report)).toEqual([]);
    }
  });

  it('defaults the service date to today', () => {
    expect(emptyReport(today).serviceDate).toBe('2026-12-03');
  });
});

describe('the standard service', () => {
  it('is what the deck shows by default: every item done', () => {
    const report = standardReport(today);
    expect(Object.values(report.statuses).every((status) => status === 'done')).toBe(true);
    expect(tally(report)).toEqual({ done: allItems.length, clear: 0, pending: 0 });
  });

  it('never claims a finding: wording describes the work, not what was found', () => {
    for (const item of allItems) {
      expect(item.doneText, item.id).not.toMatch(/found/i);
    }
  });
});

describe('what the slides show', () => {
  it('lists only the items that were marked, and counts them by status', () => {
    const report = reportWith({ malware: 'done', spyware: 'clear', hijack: 'pending' });
    const threats = reportSections.find((section) => section.id === 'threats');
    expect(threats && shownItems(threats, report).map((item) => item.id)).toEqual([
      'malware',
      'spyware',
      'hijack',
    ]);
    expect(tally(report)).toEqual({ done: 1, clear: 1, pending: 1 });
  });

  it('lights an environment area only when something in it was done or checked', () => {
    const wifi = environmentAreas.find((area) => area.label === 'Wi-Fi');
    const backup = environmentAreas.find((area) => area.label === 'Backup');
    if (!wifi || !backup) throw new Error('areas missing');
    expect(areaStatus(wifi, reportWith({ wifi: 'done' }))).toBe('covered');
    expect(areaStatus(wifi, reportWith({ cisco: 'clear' }))).toBe('covered');
    expect(areaStatus(backup, reportWith({ cloud: 'pending' }))).toBe('pending');
    expect(areaStatus(backup, reportWith({}))).toBe('none');
  });

  it('maps every environment area to real checklist items', () => {
    const ids = new Set(allItems.map((item) => item.id));
    for (const area of environmentAreas) {
      for (const id of area.items) expect(ids.has(id), `${area.label}: ${id}`).toBe(true);
    }
  });
});

describe('coverage dates', () => {
  it('adds the plan length to the service date', () => {
    expect(coverageUntil('1-year', '2026-12-03')).toBe('December 3, 2027');
    expect(coverageUntil('5-year', '2026-12-03')).toBe('December 3, 2031');
    expect(coverageUntil('lifetime', '2026-12-03')).toBe('Lifetime');
  });

  it('shows nothing without a plan or a valid date', () => {
    expect(coverageUntil('', '2026-12-03')).toBe('');
    expect(coverageUntil('1-year', 'not a date')).toBe('');
  });

  it('formats dates for people', () => {
    expect(formatLongDate('2026-12-03')).toBe('December 3, 2026');
    expect(formatLongDate('')).toBe('');
    expect(toIsoDate(today)).toBe('2026-12-03');
  });
});

describe('saved reports', () => {
  it('drops unknown statuses, plans and fields, and bounds text', () => {
    const report = sanitizeReport(
      {
        customerName: 'x'.repeat(500),
        plan: 'forever',
        serviceDate: 'yesterday',
        statuses: { malware: 'done', spyware: 'hacked', unknown: 'done' },
        injected: '<script>',
      },
      today,
    );
    expect(report.customerName).toHaveLength(80);
    expect(report.plan).toBe('');
    expect(report.serviceDate).toBe('2026-12-03');
    expect(report.statuses.malware).toBe('done');
    expect(report.statuses.spyware).toBe('skip');
    expect('unknown' in report.statuses).toBe(false);
    expect('injected' in report).toBe(false);
  });

  it('keeps a security code, bounded and without control characters', () => {
    const report = sanitizeReport({ securityCode: 'VS-48217\u0000' }, today);
    expect(report.securityCode).toBe('VS-48217');
    expect(sanitizeReport({ securityCode: 'x'.repeat(100) }, today).securityCode).toHaveLength(40);
    expect(emptyReport(today).securityCode).toBe('');
  });

  it('starts fresh from anything that is not a report', () => {
    expect(sanitizeReport(null, today)).toEqual(emptyReport(today));
    expect(sanitizeReport('nonsense', today)).toEqual(emptyReport(today));
  });

  it('keeps line breaks in notes but strips other control characters', () => {
    const report = sanitizeReport({ notes: 'Line one\nLine two\u0007' }, today);
    expect(report.notes).toBe('Line one\nLine two');
  });
});

describe('support numbers', () => {
  it('lists the three numbers in order', () => {
    expect(supportNumbers.map((number) => number.display)).toEqual([
      '1-866-666-6156',
      '1-800-482-6528',
      '1-805-666-2614',
    ]);
    for (const number of supportNumbers) {
      expect(number.tel).toBe(`+${number.display.replace(/\D/g, '')}`);
    }
  });
});

describe('whole-network protection', () => {
  it('is shown only when a network-level protection was done or checked', () => {
    expect(networkProtected(standardReport(today))).toBe(true);
    expect(networkProtected(emptyReport(today))).toBe(false);
    expect(networkProtected(reportWith({ cisco: 'clear' }))).toBe(true);
    expect(networkProtected(reportWith({ firewall: 'pending' }))).toBe(false);
  });
});
