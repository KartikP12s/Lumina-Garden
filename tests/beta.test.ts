import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePlant, SPECIES_IDS } from '../src/generator.ts';
import { clampLantern, lightBendAt } from '../src/environment.ts';

test('all three families are deterministic, visibly different, and finite over many seeds', () => {
  for (const species of SPECIES_IDS) {
    assert.deepEqual(generatePlant(42, species), generatePlant(42, species));
    for (let seed = 0; seed < 150; seed++) {
      const p = generatePlant(seed, species);
      assert.equal(p.species, species);
      assert.ok(p.height >= 1.30 && p.height <= 3.50);
      assert.ok(p.branchCount >= 4 && p.branchCount <= 11);
      for (const part of [...p.stems, ...p.leaves, ...p.petals]) {
        assert.ok(part.start >= 0 && part.end <= 1 && part.end > part.start);
        assert.ok(Object.values(part).flat().every(Number.isFinite));
      }
    }
  }
  assert.notEqual(generatePlant(42, 'crystal').branchCount, generatePlant(42, 'tree').branchCount);
  assert.notDeepEqual(generatePlant(42, 'crystal').stems, generatePlant(42, 'vine').stems);
  const tree = generatePlant(42, 'tree');
  assert.ok(tree.stems.length > 14 + tree.branchCount * 5, 'tree adds forked twigs');
});

test('light response points toward the lantern, is bounded and can be disabled', () => {
  assert.ok(lightBendAt(0, 0, 3, 0, 1)[0] > 0);
  assert.ok(lightBendAt(0, 0, -3, 0, 1)[0] < 0);
  assert.ok(lightBendAt(0, 0, 3, 3, 0).every(n => n === 0));
  assert.deepEqual(lightBendAt(0, 0, 0, 0, 1), [0, 0]);
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
    const v = lightBendAt(1, -1, x, z, 1);
    assert.ok(v.every(Number.isFinite));
    assert.ok(Math.hypot(...v) <= 0.065);
  }
});

test('lantern placement is clamped to a four-unit ground radius', () => {
  for (const p of [[0, 0], [2, -1], [-4, 4], [100, -100]]) {
    const result = clampLantern(p[0], p[1]);
    assert.ok(result.every(Number.isFinite));
    assert.ok(Math.hypot(...result) <= 4.00000001);
  }
  assert.deepEqual(clampLantern(2, -1), [2, -1]);
});
