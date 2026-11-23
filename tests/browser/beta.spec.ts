import { test, expect } from '@playwright/test';

const slider = async (page: any, id: string, value: string) => page.locator(id).evaluate((input: HTMLInputElement, v: string) => { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); }, value);

test('three growing families respond to one movable lantern and keep their seeds', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/'); await page.locator('#start-garden').click();
  await slider(page, '#wind', '0'); await slider(page, '#response', '1');
  for (const id of ['crystal', 'vine', 'tree']) {
    await page.locator('#species').selectOption(id); await page.locator('#plant').click();
  }
  expect(await page.evaluate(() => (window as any).__lumina.species)).toEqual(['crystal', 'vine', 'tree']);
  const seeds = await page.evaluate(() => (window as any).__lumina.seeds);
  await slider(page, '#lamp-x', '3.5');
  await page.waitForTimeout(900);
  expect(await page.evaluate(() => (window as any).__lumina.lightResponses.every((p: number[]) => p[0] > 0))).toBe(true);
  await slider(page, '#lamp-x', '-3.5');
  await page.waitForTimeout(900);
  expect(await page.evaluate(() => (window as any).__lumina.lightResponses.every((p: number[]) => p[0] < 0))).toBe(true);
  expect(await page.evaluate(() => (window as any).__lumina.seeds)).toEqual(seeds);
  if (!await page.locator('#garden-tools').isVisible()) await page.locator('#open-tools').click();
  await page.locator('#shadows').uncheck(); await page.waitForTimeout(100);
  expect(await page.evaluate(() => (window as any).__lumina.lantern.shadows)).toBe(false);
  await page.locator('#shadows').check();
  await expect(page.locator('#finish')).toBeEnabled({ timeout: 14000 });
  await page.locator('#finish').click();
  await expect(page.locator('#garden-summary')).toContainText('3 / 3');
  await expect(page.locator('#garden-summary')).toContainText('Spiral Vine');
  await page.locator('#restart-garden').click();
  await expect(page.locator('.plant-card')).toHaveCount(0);
  await expect(page.locator('#species')).toHaveValue('crystal');
  await expect(page.locator('#response')).toHaveValue('0.65');
  await expect(page.locator('#shadows')).toBeChecked();
  expect(errors).toEqual([]);
});

test('lantern ground mode moves the light without planting or bypassing the cap', async ({ page }) => {
  await page.goto('/'); await page.locator('#start-garden').click();
  await page.locator('#mode-lantern').click();
  const canvas = page.locator('#viewport canvas'); const b = await canvas.boundingBox();
  if (!b) throw new Error('Canvas absent');
  const before = await page.evaluate(() => (window as any).__lumina.lantern);
  await canvas.click({ position: { x: b.width * .50, y: b.height * .60 } });
  expect(await page.evaluate(() => (window as any).__lumina.plantCount)).toBe(0);
  expect(await page.evaluate(() => (window as any).__lumina.lantern)).not.toEqual(before);
  for (let i = 0; i < 5; i++) await page.locator('#plant').click();
  await expect(page.locator('#plant')).toBeDisabled();
  await page.locator('#mode-lantern').click();
  await canvas.click({ position: { x: b.width * .56, y: b.height * .62 } });
  await expect(page.locator('.plant-card')).toHaveCount(5);
  await expect(page.locator('#mode-lantern')).toHaveAttribute('aria-pressed', 'true');
});

test('lantern can be disabled and beta benchmark locks all new controls', async ({ page }) => {
  await page.goto('/'); await page.locator('#start-garden').click();
  await page.locator('#open-tools').click();
  await page.locator('#lantern').uncheck();
  expect(await page.evaluate(() => (window as any).__lumina.lantern.enabled)).toBe(false);
  expect(await page.evaluate(() => (window as any).__lumina.lantern.shadows)).toBe(false);
  await page.locator('#lantern').check();
  if (!await page.locator('#garden-tools').isVisible()) await page.locator('#open-tools').click();
  await page.locator('#lab summary').click();
  await page.locator('#workload').selectOption('tree');
  await page.locator('#benchmark').click();
  for (const id of ['species', 'lamp-x', 'lamp-z', 'response', 'shadows', 'mode-lantern']) await expect(page.locator('#' + id)).toBeDisabled();
  expect(await page.evaluate(() => (window as any).__lumina.benchmark.version)).toBe('0.4.0-feature-complete');
  expect(await page.evaluate(() => (window as any).__lumina.species)).toEqual(['tree']);
  await page.locator('#stop').click(); await expect(page.locator('#species')).toBeEnabled();
  await page.locator('#menu').click(); await page.locator('#start-garden').click();
  await expect(page.locator('#workload')).toHaveValue('mixed');
  await expect(page.locator('.plant-card')).toHaveCount(0);
});
