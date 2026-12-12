/** Record the final menu → grow → finish loop and two pillars on the actual build. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const url = process.argv[2] || 'http://127.0.0.1:4179/';
const output = 'artifacts/final-release/video';
const viewport = { width: 1280, height: 710 };
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport, deviceScaleFactor: 1, recordVideo: { dir: output, size: viewport } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

async function caption(title, detail) {
  // A manual popover stays above native menu and summary dialogs. It records
  // as part of the screencast and has no effect on the shipped app.
  await page.evaluate(({ title, detail }) => {
    let card = document.getElementById('recording-caption');
    if (!card) {
      card = document.createElement('div');
      card.id = 'recording-caption';
      card.setAttribute('popover', 'manual');
      card.style.cssText = 'position: fixed; inset: 192px 26px auto auto; margin: 0; padding: 13px 17px; max-width: 382px; box-sizing: border-box; border: 1px solid #536b54; border-left: 4px solid #b8e0a3; border-radius: 10px; background: #11231ff2; color: #f4fff1; font: 17px/1.4 system-ui, sans-serif; pointer-events: none; z-index: 2147483647;';
      card.append(document.createElement('strong'), document.createElement('div'));
      card.firstElementChild.style.cssText = 'display: block; color: #c7ecb3; font-size: 19px; margin-bottom: 4px;';
      document.body.append(card);
    }
    if (card.matches(':popover-open')) card.hidePopover();
    card.firstElementChild.textContent = title;
    card.lastElementChild.textContent = detail;
    card.showPopover();
  }, { title, detail });
}

async function hold(seconds) {
  await page.waitForTimeout(seconds * 1000);
}

async function clickSoil(x, y) {
  const canvas = page.locator('#viewport canvas');
  const box = await canvas.boundingBox();
  await canvas.click({ position: { x: Math.round(x * box.width), y: Math.round(y * box.height) } });
}

async function range(id, value) {
  await page.locator(id).evaluate((input, next) => {
    input.value = String(next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

async function compareLighting(control, checked) {
  await page.locator('#open-tools').click();
  await page.locator('#render-controls').evaluate(details => { details.open = true; });
  await page.locator(control).setChecked(checked);
  await page.locator('#close-tools').click();
}

try {
  await page.goto(url);
  await page.waitForFunction(() => window.__lumina?.version === '1.0.0');
  await caption('LuminaGarden 1.0', 'Kartik Patel and Safa Akbar · Grow a small, glowing garden, guide the light, and finish when every plant is in bloom.');
  await hold(6);
  await page.locator('#start-garden').click();
  await caption('Start the garden', 'Choose a family and plant a seed. The first-step cue clears once the garden is underway.');
  await hold(4);
  await page.locator('#plant').click();
  await caption('Grow three plant families', 'The nine-second growth sequence begins at the soil. Each new part emerges where it attaches to the plant.');
  await hold(4);
  await page.locator('#species').selectOption('vine');
  await page.locator('#plant').click();
  await hold(4);
  await page.locator('#species').selectOption('tree');
  await page.locator('#plant').click();
  await caption('Shape the garden', 'Select Move lantern and click the soil. The lantern follows the click and the taller parts of the plants lean toward the light.');
  await hold(3);
  await page.locator('#mode-lantern').click();
  const before = await page.evaluate(() => window.__lumina.lantern);
  await clickSoil(.37, .62);
  assert.notDeepEqual(await page.evaluate(() => window.__lumina.lantern), before);
  await hold(4);
  await clickSoil(.65, .62);
  await hold(4);
  await expect(page.locator('#finish')).toBeEnabled();
  await caption('Finish garden', 'The finish button lights up once all three plants are mature. It opens a summary of the garden you created.');
  await hold(5);
  await page.locator('#finish').click();
  await expect(page.locator('#garden-summary')).toContainText('3 plants, fully grown');
  await caption('The loop is complete', 'The summary shows your plant families, branches, leaves, and atmosphere. Grow another garden to reset.');
  await hold(7);
  await page.locator('#restart-garden').click();
  await caption('Pillar 1 · Seeded plant forms', 'A seed chooses a form profile and samples bounded rules for trunk lean, height, crown width, and branch angles.');
  await hold(4);
  await page.locator('#species').selectOption('tree');
  for (const [seed, x] of [['0', .305], ['1', .5], ['4', .7]]) {
    await page.locator('#open-tools').click();
    await page.locator('#seed').fill(seed);
    await page.locator('#close-tools').click();
    await clickSoil(x, .577);
    await hold(1);
  }
  await page.mouse.move(20, 65);
  await caption('Growth follows attachment points', 'Each stem segment, branch, and leaf has a start and end on the growth clock. Smoothstep eases each part in from its base.');
  await hold(10);
  assert.deepEqual(await page.evaluate(() => window.__lumina.forms), ['Column', 'Windswept', 'Canopy']);
  await caption('Same family, three silhouettes', 'Column, Windswept, and Canopy use the same tree family. Repeating a seed recreates its geometry in this generator version.');
  await hold(12);
  await caption('Pillar 2 · Emission, point lights, bloom', 'Emission makes the leaf surface bright along its vein and tip. Each plant has a point light that colors nearby soil. Bloom adds the soft halo.');
  await hold(10);
  await compareLighting('#bloom', false);
  await caption('Bloom off', 'Bright leaves and colored soil remain. Only the screen-space halo disappears because the blur pass is disabled.');
  await hold(9);
  await compareLighting('#bloom', true);
  await compareLighting('#lights', false);
  await caption('Plant lights off', 'The leaves still glow, but the colored spill on the soil is missing. The light sources and the material effect do different jobs.');
  await hold(9);
  await compareLighting('#lights', true);
  await page.locator('#mode-lantern').click();
  await caption('Shadows move with the plants', 'Wind and light response bend the same vertices in both the color pass and the shadow pass. The lantern is the only light that renders shadows.');
  await clickSoil(.34, .63);
  await hold(6);
  await clickSoil(.67, .63);
  await hold(6);
  await page.locator('#open-tools').click();
  await range('#daylight', .8);
  await page.locator('#close-tools').click();
  await caption('Daylight and final polish', 'Daylight softens emission and bloom. The final dusk settings keep petals readable, while softer shadow filtering calms harsh ground edges.');
  await hold(8);
  await caption('Play LuminaGarden', 'lumina-garden-zeta.vercel.app · Final release 1.0 · Five plants, three families, one garden.');
  await hold(6);
  assert.deepEqual(errors, []);
} finally {
  const video = page.video();
  await context.close();
  await video.saveAs(`${output}/lumina-final.webm`);
  await browser.close();
}
