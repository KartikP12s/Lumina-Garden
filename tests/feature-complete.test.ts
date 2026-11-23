import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePlant, SPECIES_IDS } from '../src/generator.ts';

test('each family has multiple silhouettes with substantial height and spread variation', () => {
  for (const family of SPECIES_IDS) {
    const plants = Array.from({ length: 300 }, (_, seed) => generatePlant(seed, family));
    assert.ok(new Set(plants.map(p => p.form)).size >= 3, `${family} needs multiple structural forms`);
    const heights = plants.map(p => p.height).sort((a, b) => a - b);
    const spreads = plants.map(p => {
      const positions = p.leaves.map(l => l.position);
      return Math.max(...positions.map(p => p[0])) - Math.min(...positions.map(p => p[0]))
        + Math.max(...positions.map(p => p[2])) - Math.min(...positions.map(p => p[2]));
    }).sort((a, b) => a - b);
    assert.ok(heights[285] / heights[15] > 1.4, `${family}: height silhouettes too similar`);
    assert.ok(spreads[285] / spreads[15] > 1.7, `${family}: crown widths too similar`);
  }
});

test('expanded silhouettes retain anchored roots and bounded finite growth geometry', () => {
  for (const family of SPECIES_IDS) for (let seed = 0; seed < 300; seed++) {
    const plant = generatePlant(seed, family);
    assert.ok(plant.stems[0].from.every(n => n === 0));
    assert.deepEqual(plant, generatePlant(seed, family));
    assert.ok(plant.stems.length <= 200 && plant.leaves.length <= 120 && plant.petals.length <= 12);
    for (const part of [...plant.stems, ...plant.leaves, ...plant.petals]) {
      assert.ok(Object.values(part).flat().filter(v => typeof v === 'number').every(Number.isFinite));
      assert.ok(part.start >= 0 && part.end <= 1 && part.end > part.start);
    }
    for (const stem of plant.stems) {
      assert.ok(stem.from[1] >= 0 && stem.to[1] >= 0);
      assert.ok(stem.radius > 0);
      assert.ok(stem.to.every(n => Math.abs(n) < 5));
      assert.ok(Math.hypot(...stem.to.map((v, i) => v - stem.from[i])) > 0);
    }
  }
});
