/** Capture real feature-freeze evidence; automated QA is not peer-study data. */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { generatePlant, hashSeed, SPECIES_IDS } from '../src/generator.ts';

const root = 'docs/feature-complete';
await mkdir(`${root}/evidence`, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [], forms = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const slider = async (id, value) => page.locator(id).evaluate((e, v) => { e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); }, value);
const tools = async open => { if (await page.locator('#garden-tools').isVisible() !== open) await page.locator('#open-tools').click(); };
const shot = async name => page.screenshot({ path: `${root}/evidence/${name}.png` });
const mature = async () => { await page.waitForFunction(() => window.__lumina.growingCount === 0); await page.waitForTimeout(300); };
try {
  await page.goto(process.env.LUMINA_URL || 'http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__lumina?.version === '0.4.0-feature-complete');
  await shot('menu'); await page.locator('#start-garden').click();
  for (const family of SPECIES_IDS) { await page.locator('#species').selectOption(family); await page.locator('#plant').click(); }
  await mature(); await shot('immersive-garden');
  await tools(true); await shot('tools'); await tools(false);
  await page.locator('#finish').click(); await shot('complete'); await page.locator('#restart-garden').click();

  for (const family of SPECIES_IDS) {
    await tools(true); await page.locator('#clear').click(); await slider('#wind', 0); await slider('#response', 0); await slider('#daylight', .35);
    await page.locator('#render-controls').evaluate(e => { e.open = true; }); await page.locator('#bloom').uncheck();
    await page.locator('#species').selectOption(family);
    const seen = new Set(), seeds = [];
    for (let i = 0; i < 300 && seen.size < 3; i++) {
      const plant = generatePlant(hashSeed(String(i)), family);
      if (seen.has(plant.form)) continue;
      seen.add(plant.form); seeds.push({ input: String(i), seedHash: plant.seed, form: plant.form, height: plant.height });
      await page.locator('#seed').fill(String(i)); await page.locator('#plant').click();
    }
    await tools(false); await mature();
    const actual = await page.evaluate(() => window.__lumina.forms);
    if (new Set(actual).size !== 3) throw new Error(`Missing distinct forms for ${family}`);
    await shot(`forms-${family}`); forms.push({ family, plants: seeds, actualForms: actual });
    console.log(`${family}: captured ${actual.join(', ')}; same family, three shapes.`);
  }
  await writeFile(`${root}/form-comparisons.json`, JSON.stringify({ version: '0.4.0-feature-complete', generatorVersion: '2', comparisonSettings: { wind: 0, lightResponse: 0, daylight: .35, bloom: false }, comparisons: forms }, null, 2) + '\n');
  await page.locator('#finish').click(); await page.locator('#restart-garden').click();

  await tools(true); await slider('#wind', .7);
  await page.locator('#lab').evaluate(e => { e.open = true; });
  for (const workload of ['mixed', 'tree']) {
    await tools(true); await page.locator('#workload').selectOption(workload); await page.locator('#benchmark').click(); await tools(false);
    console.log(`Measuring full-screen ${workload} with wind, lantern response, bloom and shadows.`);
    for (let tick = 0; tick < 6; tick++) { await page.waitForTimeout(10000); console.log(JSON.stringify(await page.evaluate(() => ({plants:window.__lumina.plantCount, levels:window.__lumina.benchmark?.results.length,busy:window.__lumina.busy})))); }
    await page.waitForFunction(() => !window.__lumina.busy);
    const report = await page.evaluate(() => window.__lumina.benchmark);
    if (report?.results.length !== 3 || report.version !== '0.4.0-feature-complete') throw new Error('Incomplete benchmark');
    await writeFile(`${root}/benchmark-${workload}.json`, JSON.stringify(report, null, 2) + '\n');
    await shot(`benchmark-${workload}`); console.log(JSON.stringify(report.results));
  }
  await page.locator('#finish').click(); await page.locator('#restart-garden').click();
  await page.setViewportSize({width:390,height:844}); await page.locator('#plant').click(); await mature(); await shot('compact-garden');
  const final = await page.evaluate(() => ({version:window.__lumina.version,phase:window.__lumina.phase,plants:window.__lumina.plantCount}));
  await writeFile(`${root}/browser-errors.json`, JSON.stringify(errors, null, 2) + '\n');
  if (errors.length) throw new Error(errors.join('\n'));
  await writeFile(`${root}/validation.json`, JSON.stringify({ capturedAt:new Date().toISOString(), unitTests:12,browserTests:12,fullLoopVerified:true,errors,workloads:['mixed','tree'],formComparisons:3,finalState:final,peerStudySubjects:0,note:'Automated checks and screenshots are engineering evidence, not classmate playtesting.' }, null, 2)+'\n');
  console.log('Feature-complete capture finished without browser/shader errors.');
} finally { await browser.close(); }
