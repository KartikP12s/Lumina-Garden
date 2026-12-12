/** Record the published build and capture matched screenshots for the final talk. */
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const output = 'artifacts/final-presentation';
const url = process.env.LUMINA_URL || 'https://lumina-garden-zeta.vercel.app/';
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const frame = { width: 1280, height: 720 };
const errors = [];
const settings = { viewport: frame, deviceScaleFactor: 1 };

function trackErrors(page) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
}

async function openGarden(page) {
  trackErrors(page);
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
  assert.ok(response.ok(), 'Hosted garden failed to load');
  await page.waitForFunction(() => window.__lumina?.version === '0.4.0-feature-complete');
}

async function clickSoil(page, x, y) {
  const canvas = page.locator('#viewport canvas');
  const box = await canvas.boundingBox();
  await canvas.click({ position: { x: Math.round(x * box.width), y: Math.round(y * box.height) } });
}

async function moveLantern(page, x, y) {
  const before = await page.evaluate(() => window.__lumina.lantern);
  await clickSoil(page, x, y);
  assert.notDeepEqual(await page.evaluate(() => window.__lumina.lantern), before);
}

async function recordViewport(page) {
  const directory = await mkdtemp(`${output}/demo-frames-`);
  const frames = [];
  let capturing = true;
  const record = (async () => {
    while (capturing) {
      const time = performance.now();
      const filename = `frame-${String(frames.length).padStart(4, '0')}.jpg`;
      await page.screenshot({ path: `${directory}/${filename}`, quality: 84 });
      frames.push({ time, filename });
      await new Promise(resolve => setTimeout(resolve, 16));
    }
  })();
  return async () => {
    capturing = false;
    await record;
    const tail = performance.now();
    const manifest = frames.flatMap((frame, index) => [
      `file '${frame.filename}'`,
      `duration ${((frames[index + 1]?.time ?? tail) - frame.time) / 1000}`,
    ]);
    manifest.push(`file '${frames.at(-1).filename}'`);
    const filename = `${directory}/demo.ffconcat`;
    await writeFile(filename, `ffconcat version 1.0\n${manifest.join('\n')}\n`);
    await writeFile(`${output}/demo-manifest.txt`, `${filename}\n`);
  };
}

try {
  if (!process.argv.includes('--stills-only')) {
    const page = await browser.newPage(settings);
    await openGarden(page);
    const stopRecording = await recordViewport(page);
    await page.waitForTimeout(1900);
    await page.locator('#start-garden').click();
    await page.waitForTimeout(1000);
    await page.locator('#plant').click();
    await page.waitForTimeout(1500);
    await page.locator('#species').selectOption('vine');
    await page.locator('#plant').click();
    await page.waitForTimeout(1500);
    await page.locator('#species').selectOption('tree');
    await page.locator('#plant').click();
    await page.waitForTimeout(3800);
    await page.locator('#mode-lantern').click();
    await moveLantern(page, .37, .65);
    await page.waitForTimeout(2300);
    await moveLantern(page, .64, .63);
    await page.waitForTimeout(3700);
    await expect(page.locator('#finish')).toBeEnabled({ timeout: 12000 });
    await page.waitForTimeout(1600);
    await page.locator('#finish').click();
    await expect(page.locator('#garden-summary')).toContainText('3 plants, fully grown');
    await page.waitForTimeout(3700);
    await page.locator('#restart-garden').click();
    await expect(page.locator('#plant-count')).toHaveText('0 / 5');
    await page.waitForTimeout(1400);
    await stopRecording();
    console.log('Recorded menu, three plants growing, lantern movement, completion, and reset.');
  }

  if (!process.argv.includes('--video-only')) await captureStills();
} finally {
  await browser.close();
}

async function captureStills() {
  const evidence = await browser.newPage(settings);
  const shot = name => evidence.screenshot({ path: `${output}/${name}.png` });
  const setSlider = (id, value) => evidence.locator(id).evaluate((el, next) => {
    el.value = String(next);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
  await openGarden(evidence);
  await shot('demo-poster');
  await evidence.locator('#start-garden').click();
  await evidence.locator('#open-tools').click();
  await setSlider('#wind', 0);
  await setSlider('#response', 0);
  await setSlider('#daylight', .2);
  await evidence.locator('#render-controls').evaluate(el => { el.open = true; });
  await evidence.locator('#bloom').uncheck();
  await evidence.locator('#close-tools').click();
  await evidence.locator('#plant').click();
  const growthStart = await evidence.evaluate(() => window.__lumina.elapsed);
  for (const [name, seconds] of [['sprout', .35], ['stem', 2.4], ['branches', 4.5], ['mature', 9.2]]) {
    await evidence.waitForFunction(end => window.__lumina.elapsed >= end, growthStart + seconds);
    await shot(name);
  }

  await evidence.locator('#open-tools').click();
  await evidence.locator('#clear').click();
  await evidence.locator('#species').selectOption('tree');
  for (const seed of ['0', '1', '4']) {
    await evidence.locator('#seed').fill(seed);
    await evidence.locator('#plant').click();
  }
  await evidence.locator('#close-tools').click();
  await evidence.waitForFunction(() => window.__lumina.growingCount === 0);
  assert.deepEqual(await evidence.evaluate(() => window.__lumina.forms), ['Column', 'Windswept', 'Canopy']);
  await shot('forms');
  await evidence.locator('#open-tools').click();
  await evidence.locator('#bloom').check();
  await evidence.locator('#close-tools').click();
  await shot('bloom-on');
  await evidence.locator('#open-tools').click();
  await evidence.locator('#bloom').uncheck();
  await evidence.locator('#shadows').uncheck();
  await evidence.locator('#close-tools').click();
  await shot('shadows-off');
  await evidence.locator('#open-tools').click();
  await evidence.locator('#shadows').check();
  await evidence.locator('#close-tools').click();
  await shot('shadows-on');
  await evidence.locator('#open-tools').click();
  await setSlider('#response', 1);
  await evidence.locator('#close-tools').click();
  await evidence.locator('#mode-lantern').click();
  await moveLantern(evidence, .36, .58);
  await evidence.mouse.move(5, 5);
  await evidence.waitForTimeout(3800);
  await shot('lantern-left');
  await moveLantern(evidence, .65, .60);
  await evidence.mouse.move(5, 5);
  await evidence.waitForTimeout(3800);
  await shot('lantern-right');
  await evidence.locator('#mode-plant').click();
  for (const [seed, form] of [['0', 'Column'], ['1', 'Windswept'], ['4', 'Canopy']]) {
    await evidence.locator('#open-tools').click();
    await evidence.locator('#clear').click();
    await setSlider('#response', 0);
    await evidence.locator('#seed').fill(seed);
    await evidence.locator('#close-tools').click();
    await evidence.locator('#plant').click();
    await evidence.waitForFunction(() => window.__lumina.growingCount === 0);
    assert.deepEqual(await evidence.evaluate(() => window.__lumina.forms), [form]);
    await shot(form.toLowerCase());
  }
  assert.deepEqual(errors, []);
  console.log('Captured actual growth stages, tree forms, and matched lighting comparisons.');
}
