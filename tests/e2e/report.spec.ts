import { cpSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/*
 * The /report post-sales deck (public/report, built by scripts/build-decks.mjs).
 * It opens straight on the slides with the standard service; the pencil button
 * opens a checklist where the technician can change items for a customer.
 * These tests cover both, persistence, accessibility, and the folder opened
 * on its own from disk.
 */

const deck = '/report/index.html';
const activeSlide = 'section[aria-roledescription="slide"]:not([hidden]):not([aria-hidden="true"])';

async function waitForDeck(page: Page) {
  await expect(page.locator('[data-deck][data-ready]')).toHaveCount(1);
}

/** Click the visible choice for an item, the way a person would. */
async function mark(page: Page, itemId: string, status: 'done' | 'clear' | 'pending' | 'skip') {
  await page.locator(`label:has(input[name="status-${itemId}"][value="${status}"])`).click();
  await expect(page.locator(`input[name="status-${itemId}"][value="${status}"]`)).toBeChecked();
}

/** The "Staying safe" slide: second to last. */
async function goToStaySafe(page: Page) {
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator(activeSlide)).toHaveAttribute('aria-label', /: Stay protected$/);
}

async function openChecklist(page: Page) {
  await page.getByRole('button', { name: 'Edit report' }).click();
  await expect(page.getByLabel('Customer name')).toBeVisible();
}

async function backToPresentation(page: Page) {
  await page.getByRole('button', { name: 'Back to presentation' }).click();
  await waitForDeck(page);
}

async function expectNoSeriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    serious,
    serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`).join('\n'),
  ).toEqual([]);
}

test.describe('report deck on the website', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(deck);
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
    await waitForDeck(page);
  });

  test('opens straight on the presentation, with no form in front of it', async ({ page }) => {
    await expect(page).toHaveTitle(/Your service report/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByLabel('Customer name')).toHaveCount(0);
    await expect(page.locator(activeSlide)).toHaveAttribute('aria-label', /^1 of 9: /);
    await expect(page.getByRole('heading', { name: /what we took care of/i })).toBeVisible();
  });

  test('shows the standard service as done, slide by slide', async ({ page }) => {
    await page.getByRole('button', { name: 'Next slide' }).click();
    const threats = page.locator(activeSlide);
    await expect(threats).toContainText('We checked and cleaned your computer.');
    await expect(threats).toContainText('Everything on this slide is taken care of.');
    await expect(threats).not.toContainText(/\d+ done/);
    await expect(threats).toContainText('Scanned and cleaned');
    await expect(threats).not.toContainText(/found/i);
    await page.keyboard.press('End');
    await expect(page.locator(activeSlide)).toHaveAttribute('aria-label', /^9 of 9: Thank you$/);
    await expect(page.locator(activeSlide)).toContainText(
      'Thank you for choosing Visio Solutions.',
    );
    // No slide points back to the sales deck.
    const text = await page.locator('[data-deck]').evaluate((node) => node.textContent ?? '');
    expect(text).not.toMatch(/promised|summary/i);
  });

  test('the staying-safe slide lists the three support numbers under the toll-free heading', async ({
    page,
  }) => {
    await goToStaySafe(page);
    const last = page.locator(activeSlide);
    await expect(last).toContainText('Toll-Free Support Numbers');
    for (const number of ['1-866-666-6156', '1-800-482-6528', '1-805-666-2614']) {
      await expect(last.getByRole('link', { name: new RegExp(number) })).toBeVisible();
    }
    await expect(last.getByRole('link', { name: /1-866-666-6156/ })).toHaveAttribute(
      'href',
      'tel:+18666666156',
    );
  });

  test('the staying-safe slide carries the security notice and the monthly check-up', async ({
    page,
  }) => {
    await goToStaySafe(page);
    const last = page.locator(activeSlide);
    await expect(last).toContainText('Very important');
    await expect(last).toContainText('Call us once a month for a check-up.');
    const notice = last.getByRole('region', { name: 'Important Security Notice' });
    await expect(notice).toContainText('we assign each customer a Unique Security Code');
    await expect(notice).toContainText('ask for this code');
    await expect(notice).toContainText('do not share any information');
    await expect(notice).toContainText(
      'Only our verified technicians will have your security code.',
    );
    // No code recorded: no empty code box.
    await expect(notice).not.toContainText('Your security code');

    // With a code recorded, the customer sees it in the notice.
    await openChecklist(page);
    await page.getByLabel('Customer security code').fill('VS-48217');
    await backToPresentation(page);
    await goToStaySafe(page);
    await expect(
      page.locator(activeSlide).getByRole('region', { name: 'Important Security Notice' }),
    ).toContainText('VS-48217');
  });

  test('the deck ends on a thank-you slide, with the customer name when recorded', async ({
    page,
  }) => {
    await openChecklist(page);
    await page.getByLabel('Customer name').fill('Jane Smith');
    await backToPresentation(page);
    await page.keyboard.press('End');
    const last = page.locator(activeSlide);
    await expect(last).toHaveAttribute('aria-label', /^9 of 9: Thank you$/);
    await expect(last).toContainText('Thank you, Jane, for choosing Visio Solutions.');
    await expect(last).toContainText('We’re here whenever you need us.');
    await expect(last).toContainText('1-866-666-6156');
    await expect(page.getByRole('button', { name: 'Next slide' })).toBeDisabled();
  });

  test('the cover lists the areas taken care of, not a bare number', async ({ page }) => {
    const cover = page.locator(activeSlide);
    await expect(cover).toContainText('What we took care of');
    for (const area of [
      'Threat clean-up',
      'Performance & setup',
      'Every entry point',
      'Whole-network protection',
      '24/7 expert support',
    ]) {
      await expect(cover).toContainText(area);
    }
    await expect(cover).not.toContainText(/\d+\s*Taken care of/i);
  });

  test('the protection slide shows the whole network, not just the computer', async ({ page }) => {
    await page.goto(`${deck}#s5`);
    await waitForDeck(page);
    const slide = page.locator(activeSlide);
    await expect(slide).toContainText('for your whole network');
    await expect(slide).toContainText('Protected network');
    for (const device of ['This computer', 'Other computers', 'Phones & tablets']) {
      await expect(slide).toContainText(device);
    }

    // Without any network-level protection recorded, it does not claim the network.
    await openChecklist(page);
    for (const id of ['firewall', 'sonicwall', 'cisco']) await mark(page, id, 'skip');
    await backToPresentation(page);
    await page.goto(`${deck}#s5`);
    await waitForDeck(page);
    await expect(page.locator(activeSlide)).not.toContainText('Protected network');
  });

  test('the technician can change items, and the slides follow', async ({ page }) => {
    await openChecklist(page);
    await page.getByLabel('Customer name').fill('Jane Smith');
    await page.locator('label:has(input[name="plan"][value="1-year"])').click();
    await mark(page, 'spyware', 'clear');
    await mark(page, 'hijack', 'skip');
    await mark(page, 'cloud', 'pending');
    for (const id of ['sonicwall', 'cisco', 'barracuda']) await mark(page, id, 'skip');
    await backToPresentation(page);

    await expect(page.locator(activeSlide)).toContainText('Jane Smith');
    await expect(page.locator(activeSlide)).toContainText('1-Year Protection');
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect(page.locator(activeSlide)).toContainText('Checked — all clear');
    const text = await page.locator('[data-deck]').evaluate((node) => node.textContent ?? '');
    for (const left of ['Browser hijacks', 'SonicWall', 'Cisco', 'Barracuda']) {
      expect(text, left).not.toContain(left);
    }
    expect(text).toContain('In progress');
    expect(text).toContain('still in progress — we’ll let you know when it’s finished.');
    expect(text).toContain('Partly in progress');

    // Kept after a reload: it reopens on the same slide, with the changes.
    await page.reload();
    await waitForDeck(page);
    await expect(page.locator(activeSlide)).toHaveAttribute('aria-label', /^2 of /);
    await expect(page.locator(activeSlide)).toContainText('Checked — all clear');
    await page.getByRole('button', { name: 'Previous slide' }).click();
    await expect(page.locator(activeSlide)).toContainText('Jane Smith');
  });

  test('"New customer" resets to the standard service but keeps the technician', async ({
    page,
  }) => {
    await openChecklist(page);
    await page.getByLabel('Customer name').fill('Jane Smith');
    await page.getByLabel('Technician').fill('Alex Morgan');
    await mark(page, 'malware', 'skip');
    page.once('dialog', (dialog) => void dialog.accept());
    await page.getByRole('button', { name: 'New customer' }).click();
    await expect(page.getByLabel('Customer name')).toHaveValue('');
    await expect(page.getByLabel('Technician')).toHaveValue('Alex Morgan');
    await expect(page.locator('input[name="status-malware"][value="done"]')).toBeChecked();
  });

  test('cannot show an empty report', async ({ page }) => {
    await openChecklist(page);
    const skips = page.locator('label:has(input[value="skip"][name^="status-"])');
    const count = await skips.count();
    for (let i = 0; i < count; i += 1) await skips.nth(i).click();
    await expect(page.getByRole('button', { name: 'Back to presentation' })).toBeDisabled();
  });

  test('every slide and the checklist pass the accessibility audit', async ({ page }) => {
    const count = await page.locator('section[aria-roledescription="slide"]').count();
    for (let n = 1; n <= count; n += 1) {
      if (n > 1) await page.getByRole('button', { name: 'Next slide' }).click();
      await expect(page.locator(activeSlide)).toHaveAttribute('aria-label', new RegExp(`^${n} of`));
      await page.waitForTimeout(1800);
      await expectNoSeriousViolations(page);
    }
    await openChecklist(page);
    await expectNoSeriousViolations(page);
  });
});

test.describe('report folder on its own', () => {
  test('contains only the page, its styles, its script, its icon and its pictures', () => {
    expect(readdirSync(join(process.cwd(), 'public', 'report')).sort()).toEqual([
      'deck.css',
      'deck.js',
      'favicon.svg',
      'img',
      'index.html',
    ]);
  });

  test('works when copied anywhere and opened straight from disk', async ({ page }) => {
    const copy = join(mkdtempSync(join(tmpdir(), 'visio-report-')), 'report');
    cpSync(join(process.cwd(), 'public', 'report'), copy, { recursive: true });
    const folderUrl = pathToFileURL(`${copy}/`).href;

    const outside: string[] = [];
    const failed: string[] = [];
    const errors: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith(folderUrl) && !url.startsWith('data:')) outside.push(url);
    });
    page.on('requestfailed', (request) => failed.push(request.url()));
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto(`${folderUrl}index.html`);
    await waitForDeck(page);
    await expect(page.locator(activeSlide)).toHaveAttribute('aria-label', /^1 of 9: /);
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect(page.locator(activeSlide)).toContainText('Scanned and cleaned');
    await openChecklist(page);
    await backToPresentation(page);

    expect(outside, 'requests outside the report folder').toEqual([]);
    expect(failed, 'failed requests').toEqual([]);
    expect(errors, 'script errors').toEqual([]);
  });
});
