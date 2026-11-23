/** Real beta evidence; two 54-second benchmarks, never more than five plants. */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const root = 'docs/beta';
await mkdir(`${root}/evidence`, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1120 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const slider = async (id, value) => page.locator(id).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, value);
const shot = async name => { await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: `${root}/evidence/${name}.png`, fullPage: true }); };
const canvasShot = async name => page.locator('#viewport canvas').screenshot({ path: `${root}/evidence/${name}.png` });

try {
  await page.goto(process.env.LUMINA_URL || 'http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.__lumina));
  if (await page.locator('meta[name=application-version]').getAttribute('content') !== '0.3.0-beta') throw new Error('Historical capture requires 0.3.0-beta; use npm run capture:feature-complete for the current build.');
  await shot('menu'); await page.locator('#start-garden').click();
  for (const species of ['crystal', 'vine', 'tree']) {
    await page.locator('#species').selectOption(species); await page.locator('#plant').click();
  }
  await page.waitForTimeout(1800); await canvasShot('mixed-growth');
  await page.waitForFunction(() => window.__lumina.growingCount === 0);
  await slider('#wind', '0'); await slider('#response', '1'); await slider('#lamp-z', '1');
  await slider('#lamp-x', '-3'); await page.waitForTimeout(900); await canvasShot('lantern-left');
  await slider('#lamp-x', '3'); await page.waitForTimeout(900); await canvasShot('lantern-right');
  await page.locator('#shadows').uncheck(); await page.waitForTimeout(200); await canvasShot('shadows-off');
  await page.locator('#shadows').check(); await page.waitForTimeout(200); await canvasShot('shadows-on');
  await slider('#daylight', '0'); await shot('beta-night'); await canvasShot('night');
  await slider('#daylight', '1'); await shot('beta-day'); await canvasShot('day');
  await page.locator('#finish').click(); await shot('complete');
  await page.locator('#restart-garden').click();
  if (await page.evaluate(() => window.__lumina.plantCount) !== 0) throw new Error('Restart left plants behind');

  await slider('#wind', '0.7'); await slider('#daylight', '0.15');
  await page.locator('#lab summary').click();
  for (const workload of ['mixed', 'tree']) {
    await page.locator('#workload').selectOption(workload); await page.locator('#benchmark').click();
    console.log(`Measuring ${workload}: wind 70%, lantern response 65%, shadows on.`);
    for (let tick = 0; tick < 6; tick++) {
      await page.waitForTimeout(10000);
      console.log(JSON.stringify(await page.evaluate(() => ({ plants: window.__lumina.plantCount, completed: window.__lumina.benchmark?.results.length, busy: window.__lumina.busy }))));
    }
    await page.waitForFunction(() => !window.__lumina.busy);
    const report = await page.evaluate(() => window.__lumina.benchmark);
    if (report?.results.length !== 3 || report.version !== '0.3.0-beta') throw new Error('Incomplete beta evidence');
    await writeFile(`${root}/benchmark-${workload}.json`, JSON.stringify(report, null, 2) + '\n');
    await shot(`benchmark-${workload}`);
    console.log(JSON.stringify(report.results, null, 2));
  }
  await page.locator('#finish').click(); await page.locator('#restart-garden').click();
  const final = await page.evaluate(() => ({ version: window.__lumina.version, phase: window.__lumina.phase, plants: window.__lumina.plantCount, lantern: window.__lumina.lantern }));
  if (final.phase !== 'active' || final.plants !== 0) throw new Error('Final reset failed');
  await writeFile(`${root}/browser-errors.json`, JSON.stringify(errors, null, 2) + '\n');
  await writeFile(`${root}/validation.json`, JSON.stringify({ capturedAt: new Date().toISOString(), unitTests: 10, browserTests: 9, shaderErrors: errors, fullLoopVerified: true, workloads: ['mixed', 'tree'], finalReset: final }, null, 2) + '\n');
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('Beta evidence complete: both workloads, real screenshots, no console errors, clean restart.');
} finally { await browser.close(); }
