import { cpSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/*
 * The /report post-sales deck (public/report, built by scripts/build-decks.mjs):
 * a checklist the technician fills in, then slides built from it. These tests
 * check that only what was marked reaches the slides, that the report is kept
 * in the browser, and that the folder works on its own from disk.
 */

const deck = '/report/index.html';
const activeSlide = 'section[aria-roledescription="slide"]:not([hidden]):not([aria-hidden="true"])';

/** Click the visible choice for an item, the way a person would. */
async function mark(page: Page, itemId: string, status: 'done' | 'clear' | 'pending' | 'skip') {
  await page.locator(`label:has(input[name="status-${itemId}"][value="${status}"])`).click();
  await expect(page.locator(`input[name="status-${itemId}"][value="${status}"]`)).toBeChecked();
}

async function fillSample(page: Page) {
  await page.getByLabel('Customer name').fill('Jane Smith');
  await page.getByLabel('Device').fill('HP laptop, Windows 11');
  await page.getByLabel('Technician').fill('Alex Morgan');
  await page.locator('label:has(input[name="plan"][value="1-year"])').click();
  await mark(page, 'malware', 'done');
  await mark(page, 'spyware', 'clear');
  await mark(page, 'wifi', 'done');
  await mark(page, 'cloud', 'pending');
  await mark(page, 'support', 'done');
}

async function startPresentation(page: Page) {
  await page.getByRole('button', { name: 'Start presentation' }).click();
  await expect(page.locator('[data-deck][data-ready]')).toHaveCount(1);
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
    await expect(page.getByLabel('Customer name')).toBeVisible();
  });

  test('cannot be presented until something is marked', async ({ page }) => {
    await expect(page).toHaveTitle(/Your service report/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('button', { name: 'Start presentation' })).toBeDisabled();
    await expect(page.getByText('Mark at least one item to start.')).toBeVisible();
  });

  test('shows only what was marked, each with its status in words', async ({ page }) => {
    await fillSample(page);
    await startPresentation(page);

    // Cover, threats, entry points, the big picture, coverage, thank you.
    await expect(page.locator('section[aria-roledescription="slide"]')).toHaveCount(6);
    await expect(page.locator(activeSlide)).toContainText('Jane Smith');
    await expect(page.locator(activeSlide)).toContainText('December');

    await page.getByRole('button', { name: 'Next slide' }).click();
    const threats = page.locator(activeSlide);
    await expect(threats).toContainText('We remove the threat and repair the damage.');
    await expect(threats).toContainText('Found and removed');
    await expect(threats).toContainText('Checked — all clear');
    await expect(threats).not.toContainText('Browser hijacks');

    await page.getByRole('button', { name: 'Next slide' }).click();
    const entry = page.locator(activeSlide);
    await expect(entry).toContainText('Secured');
    await expect(entry).toContainText('In progress');

    // Nothing that was left as "Not included" appears anywhere in the deck.
    const text = await page.locator('[data-deck]').evaluate((node) => node.textContent ?? '');
    for (const left of ['Browser hijacks', 'New device setup', 'SonicWall', 'Cisco', 'Barracuda']) {
      expect(text, left).not.toContain(left);
    }
  });

  test('keeps the report after a reload and goes back to editing', async ({ page }) => {
    await fillSample(page);
    await startPresentation(page);
    await page.reload();
    await expect(page.locator('[data-deck][data-ready]')).toHaveCount(1);
    await page.getByRole('button', { name: 'Edit report' }).click();
    await expect(page.getByLabel('Customer name')).toHaveValue('Jane Smith');
    await expect(page.locator('input[name="status-malware"][value="done"]')).toBeChecked();
  });

  test('"New customer" clears the customer but keeps the technician', async ({ page }) => {
    await fillSample(page);
    page.once('dialog', (dialog) => void dialog.accept());
    await page.getByRole('button', { name: 'New customer' }).click();
    await expect(page.getByLabel('Customer name')).toHaveValue('');
    await expect(page.getByLabel('Technician')).toHaveValue('Alex Morgan');
    await expect(page.locator('input[name="status-malware"][value="skip"]')).toBeChecked();
    await expect(page.getByRole('button', { name: 'Start presentation' })).toBeDisabled();
  });

  test('form and every slide pass the accessibility audit', async ({ page }) => {
    await expectNoSeriousViolations(page);
    await fillSample(page);
    await startPresentation(page);
    const count = await page.locator('section[aria-roledescription="slide"]').count();
    for (let n = 1; n <= count; n += 1) {
      if (n > 1) await page.getByRole('button', { name: 'Next slide' }).click();
      await expect(page.locator(activeSlide)).toHaveAttribute('aria-label', new RegExp(`^${n} of`));
      await page.waitForTimeout(1800);
      await expectNoSeriousViolations(page);
    }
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
    await fillSample(page);
    await startPresentation(page);
    await expect(page.locator(activeSlide)).toContainText('Jane Smith');
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect(page.locator(activeSlide)).toContainText('Found and removed');

    expect(outside, 'requests outside the report folder').toEqual([]);
    expect(failed, 'failed requests').toEqual([]);
    expect(errors, 'script errors').toEqual([]);
  });
});
