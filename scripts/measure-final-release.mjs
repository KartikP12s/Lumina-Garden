import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const builds = [
  { url: process.argv[2] || 'http://127.0.0.1:4178/', version: '0.4.0-feature-complete', label: 'freeze' },
  { url: process.argv[3] || 'http://127.0.0.1:4179/', version: '1.0.0', label: 'final' },
];
const output = 'docs/final';
const viewport = { width: 1440, height: 1000 };
const seeds = ['2026', '2027', '2028', '2029', '2030'];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const round = value => Number(value.toFixed(2));

async function setRange(page, id, value) {
  await page.locator(id).evaluate((input, next) => {
    input.value = String(next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

function sampleFrames({ duration, moving }) {
  return new Promise(resolve => {
    const x = document.querySelector('#lamp-x');
    const z = document.querySelector('#lamp-z');
    let hudWrites = 0;
    const observer = new MutationObserver(records => { hudWrites += records.length; });
    observer.observe(document.querySelector('#lamp-x-value'), { childList: true });
    const startUpdates = window.__lumina.lanternPositionUpdates;
    const start = performance.now();
    let inputEvents = 0;
    const timer = moving ? setInterval(() => {
      const elapsed = performance.now() - start;
      for (let step = 0; step < 3; step++) {
        const angle = (elapsed + step * 3) / 550;
        x.value = (3.5 * Math.cos(angle)).toFixed(1);
        z.value = (2.4 * Math.sin(angle)).toFixed(1);
        x.dispatchEvent(new Event('input', { bubbles: true }));
        z.dispatchEvent(new Event('input', { bubbles: true }));
        inputEvents += 2;
      }
    }, 12) : undefined;
    const frameMs = [];
    let previous;
    const frame = now => {
      if (previous !== undefined) frameMs.push(now - previous);
      previous = now;
      if (now - start < duration) return requestAnimationFrame(frame);
      clearInterval(timer);
      hudWrites += observer.takeRecords().length;
      observer.disconnect();
      resolve({ frameMs, inputEvents, hudWrites, positionUpdates: window.__lumina.lanternPositionUpdates - startUpdates });
    };
    requestAnimationFrame(frame);
  });
}

async function measure(page, moving) {
  const result = await page.evaluate(sampleFrames, { duration: 6000, moving });
  const sorted = result.frameMs.toSorted((a, b) => a - b);
  const measuredMs = result.frameMs.reduce((sum, ms) => sum + ms, 0);
  return {
    measuredSeconds: round(measuredMs / 1000),
    frames: sorted.length,
    fps: round(sorted.length * 1000 / measuredMs),
    p95FrameMs: round(sorted[Math.ceil(sorted.length * .95) - 1]),
    worstFrameMs: round(sorted.at(-1)),
    framesOver25Ms: sorted.filter(ms => ms > 25).length,
    inputEvents: result.inputEvents,
    lanternXReadoutWrites: result.hudWrites,
    lanternPositionUpdates: Number.isFinite(result.positionUpdates) ? result.positionUpdates : null,
  };
}

try {
  await mkdir(`${output}/evidence`, { recursive: true });
  const evidence = { chrome: browser.version(), headless: true, viewport, devicePixelRatio: 1, species: 'tree', seeds, wind: .35, daylight: .15, response: .65, shadows: true, bloom: 'release default', trials: [] };
  for (const build of builds) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(build.url);
    await page.waitForFunction(version => window.__lumina?.version === version, build.version);
    await page.locator('#start-garden').click();
    await page.locator('#species').selectOption('tree');
    await page.locator('#open-tools').click();
    for (const seed of seeds) {
      await page.locator('#seed').fill(seed);
      await page.locator('#plant').click();
    }
    await page.waitForFunction(() => window.__lumina.plantCount === 5 && window.__lumina.growingCount === 0);
    await setRange(page, '#wind', 0);
    await setRange(page, '#response', 0);
    await setRange(page, '#lamp-x', 0);
    await setRange(page, '#lamp-z', .5);
    await page.locator('#close-tools').click();
    await page.mouse.move(20, 65);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${output}/evidence/${build.label}-five-trees.png` });
    await setRange(page, '#wind', .35);
    await setRange(page, '#response', .65);
    await setRange(page, '#lamp-x', -2.2);
    await setRange(page, '#lamp-z', 1.8);
    await page.waitForTimeout(2000);
    const gpu = await page.evaluate(() => window.__lumina.gpu);
    const fixed = await measure(page, false);
    const rapid = [];
    for (let run = 0; run < 3; run++) {
      await page.waitForTimeout(600);
      rapid.push(await measure(page, true));
    }
    const drawCalls = Number(await page.locator('#draw-calls').textContent());
    assert.deepEqual(errors, []);
    evidence.trials.push({ version: build.version, gpu, drawCalls, fixed, rapid });
    console.log(build.version, { fixed, rapid, drawCalls });
    await page.close();
  }
  await writeFile(`${output}/frame-timing.json`, `${JSON.stringify(evidence, null, 2)}\n`);
} finally {
  await browser.close();
}
