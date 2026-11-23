import { expect, test } from '@playwright/test';

test('default experience fills the window and keeps advanced UI out of the scene', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#session-menu')).toContainText('Finish whenever all your plants are in bloom');
  await page.locator('#start-garden').click();
  await expect(page.locator('#garden-tools')).toBeHidden();
  await expect(page.locator('#open-tools')).toHaveAttribute('aria-expanded', 'false');
  const box = await page.locator('#viewport canvas').boundingBox();
  expect(box?.width).toBe(1440); expect(box?.height).toBe(1000);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  await page.locator('#species').focus(); await page.keyboard.press('p');
  expect(await page.evaluate(() => (window as any).__lumina.plantCount)).toBe(0);
  await page.locator('#viewport').focus(); await page.keyboard.press('p');
  expect(await page.evaluate(() => (window as any).__lumina.plantCount)).toBe(1);
  await page.locator('#open-tools').click();
  await expect(page.locator('#garden-tools')).toBeVisible();
  await expect(page.locator('#open-tools')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#garden-tools')).toBeHidden();
  await expect(page.locator('#open-tools')).toBeFocused();
});

test('seed replay stays available through tools and different seeds change form within a family', async ({ page }) => {
  await page.goto('/'); await page.locator('#start-garden').click();
  await page.locator('#species').selectOption('tree'); await page.locator('#open-tools').click();
  for (const seed of ['7', '8', '9', '10', '11']) {
    await page.locator('#seed').fill(seed); await page.locator('#plant').click();
  }
  const forms = await page.evaluate(() => (window as any).__lumina.forms);
  expect(new Set(forms).size).toBeGreaterThan(1);
  expect(await page.evaluate(() => (window as any).__lumina.species)).toEqual(Array(5).fill('tree'));
  await expect(page.locator('#plant')).toBeDisabled();
  await page.locator('#clear').click();
  await page.locator('#seed').fill('7'); await page.locator('#plant').click();
  expect(await page.evaluate(() => (window as any).__lumina.forms[0])).toBe(forms[0]);
});

test('compact viewport keeps primary actions reachable and tools closable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/'); await page.locator('#start-garden').click();
  await page.locator('#plant').click();
  await page.locator('#mode-lantern').click();
  await expect(page.locator('#interaction-hint')).toContainText('move the lantern');
  await page.locator('#open-tools').click(); await expect(page.locator('#close-tools')).toBeInViewport();
  await page.locator('#close-tools').click();
  await expect(page.locator('#plant')).toBeInViewport();
  await expect(page.locator('#finish')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
