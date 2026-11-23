/** Pure seeded rules. No renderer, Math.random(), or wall-clock dependency. */
export type Vec3 = readonly [number, number, number];
export interface Segment { from: Vec3; to: Vec3; radius: number; start: number; end: number }
export interface Organ { position: Vec3; direction: Vec3; length: number; width: number; start: number; end: number }
export interface PlantBlueprint {
  seed: number; species: SpeciesId; form: string; height: number; hue: number; branchCount: number;
  stems: Segment[]; leaves: Organ[]; petals: Organ[]; flower: Vec3;
}
export const MAX_PLANTS = 5;
export const GROWTH_SECONDS = 9;
export const SPECIES = {
  crystal: { name: 'Crystal Bloom', description: 'Luminous petals · branching stems' },
  vine: { name: 'Spiral Vine', description: 'A curling stem · slender teal leaves' },
  tree: { name: 'Glowing Tree', description: 'A wide crown · forked branches' },
} as const;
export type SpeciesId = keyof typeof SPECIES;
export const SPECIES_IDS = Object.keys(SPECIES) as SpeciesId[];

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(value: string): number {
  let h = 2166136261;
  for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function growthAt(progress: number, start: number, end: number): number {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function growthStage(progress: number): string {
  if (progress < 0.12) return 'Sprout';
  if (progress < 0.38) return 'Stem';
  if (progress < 0.62) return 'Branches';
  if (progress < 0.88) return 'Leaves';
  if (progress < 1) return 'Bloom';
  return 'Mature';
}

/** Versioned morphology: replay uses seed + family + generator version. */
export const GENERATOR_VERSION = '2';
type Range = readonly [number, number];
interface Form {
  name: string; height: Range; spread: Range; branches: Range; crown: Range;
  rise: Range; lean: Range; curve: number; leaf: number;
  arrangement?: 'fan' | 'swept';
}
const FORMS: Record<SpeciesId, readonly Form[]> = {
  crystal: [
    { name: 'Spire', height: [2.65, 3.25], spread: [0.45, 0.70], branches: [4, 7], crown: [0.22, 0.86], rise: [0.45, 0.75], lean: [0.04, 0.22], curve: 0.10, leaf: 0.85 },
    { name: 'Rosette', height: [1.35, 1.85], spread: [1.0, 1.40], branches: [7, 10], crown: [0.20, 0.64], rise: [0.08, 0.24], lean: [0.04, 0.18], curve: 0.06, leaf: 1.25 },
    { name: 'Fan', height: [1.90, 2.65], spread: [0.80, 1.15], branches: [5, 9], crown: [0.26, 0.82], rise: [0.25, 0.55], lean: [0.20, 0.55], curve: 0.14, leaf: 1.05, arrangement: 'fan' },
  ],
  vine: [
    { name: 'Corkscrew', height: [2.65, 3.40], spread: [0.42, 0.65], branches: [4, 7], crown: [0.20, 0.80], rise: [0.10, 0.35], lean: [0.05, 0.25], curve: 0.30, leaf: 0.95 },
    { name: 'Arch', height: [1.85, 2.65], spread: [0.65, 0.95], branches: [6, 9], crown: [0.22, 0.83], rise: [-0.10, 0.18], lean: [0.65, 1.10], curve: 0.38, leaf: 1.10 },
    { name: 'Cascade', height: [2.0, 2.85], spread: [0.85, 1.20], branches: [7, 10], crown: [0.35, 0.86], rise: [-0.28, -0.05], lean: [0.20, 0.60], curve: 0.21, leaf: 1.25, arrangement: 'swept' },
  ],
  tree: [
    { name: 'Canopy', height: [1.85, 2.50], spread: [1.15, 1.55], branches: [7, 11], crown: [0.44, 0.82], rise: [0.08, 0.25], lean: [0.05, 0.20], curve: 0.10, leaf: 1.10 },
    { name: 'Column', height: [2.80, 3.50], spread: [0.50, 0.78], branches: [6, 10], crown: [0.26, 0.86], rise: [0.40, 0.65], lean: [0.05, 0.25], curve: 0.09, leaf: 0.85 },
    { name: 'Windswept', height: [2.10, 2.95], spread: [0.90, 1.35], branches: [5, 9], crown: [0.32, 0.85], rise: [0.15, 0.48], lean: [0.65, 1.10], curve: 0.18, leaf: 1.0, arrangement: 'swept' },
  ],
};

export function generatePlant(seed: number, species: SpeciesId = 'crystal'): PlantBlueprint {
  const random = seededRandom(seed);
  const between = ([lo, hi]: Range) => lo + random() * (hi - lo);
  const form = FORMS[species][Math.floor(random() * FORMS[species].length)];
  const height = between(form.height), spread = between(form.spread);
  const hue = species === 'vine' ? between([0.40, 0.53]) : species === 'tree' ? between([0.74, 0.86]) : between([0.35, 0.78]);
  const branchCount = Math.floor(between([form.branches[0], form.branches[1] + 1]));
  const lean = between(form.lean), phase = random() * Math.PI * 2;
  const coils = between([1.1, 2.4]), thickness = between([0.78, 1.30]);
  const leafScale = form.leaf * between([0.80, 1.18]);
  const stems: Segment[] = [], leaves: Organ[] = [], petals: Organ[] = [];
  const trunkAt = (t: number): Vec3 => {
    const angle = phase + t * (species === 'vine' ? coils * Math.PI * 2 : 2.0);
    const curl = Math.sin(t * Math.PI * 0.85) * form.curve;
    return [Math.cos(phase) * lean * t * t + Math.sin(angle) * curl * t,
      height * t, Math.sin(phase) * lean * t * t + Math.cos(angle) * curl * t];
  };
  const trunkSteps = species === 'vine' ? 24 : 14 + Math.floor(random() * 5);
  for (let i = 0; i < trunkSteps; i++) {
    const t = i / trunkSteps;
    stems.push({ from: trunkAt(t), to: trunkAt((i + 1) / trunkSteps), radius: (species === 'tree' ? 0.067 : species === 'vine' ? 0.031 : 0.047) * thickness * (1 - t * 0.66), start: t * 0.30, end: (i + 1) / trunkSteps * 0.30 + 0.06 });
  }
  for (let b = 0; b < branchCount; b++) {
    const t = form.crown[0] + (b + 0.15 + random() * 0.30) / branchCount * (form.crown[1] - form.crown[0]);
    const origin = trunkAt(t);
    const angle = form.arrangement === 'fan' ? phase + (b % 2) * Math.PI + between([-0.28, 0.28])
      : form.arrangement === 'swept' ? phase + (b / (branchCount - 1) - 0.5) * Math.PI * 1.1
      : phase + b * 2.399963 + between([-0.32, 0.32]);
    const length = spread * between([0.75, 1.10]) * (1.18 - t * 0.40);
    const rise = between(form.rise), arch = between([0.06, 0.22]);
    const at = (u: number): Vec3 => [origin[0] + Math.cos(angle) * length * u,
      origin[1] + rise * u + arch * Math.sin(u * Math.PI), origin[2] + Math.sin(angle) * length * u];
    const start = 0.33 + t * 0.13;
    for (let j = 0; j < 5; j++) {
      stems.push({ from: at(j / 5), to: at((j + 1) / 5), radius: 0.026 * thickness * (1 - j / 5 * 0.65), start: start + j * 0.028, end: start + (j + 1) * 0.028 + 0.018 });
    }
    const leafCount = 3 + Math.floor(random() * 4);
    for (let l = 0; l < leafCount; l++) {
      const u = 0.28 + l / (leafCount - 1) * 0.72;
      const a = angle + (l % 2 === 0 ? 1 : -1) * between([0.50, 1.0]);
      leaves.push({ position: at(u), direction: [Math.cos(a), between([0.25, 1.1]), Math.sin(a)], length: between([0.30, 0.49]) * leafScale * (species === 'vine' ? 1.35 : 1), width: between([0.085, 0.16]) * leafScale * (species === 'vine' ? 0.58 : species === 'tree' ? 1.12 : 1), start: 0.63 + t * 0.10 + u * 0.035, end: 0.84 + u * 0.03 });
    }
    if (species === 'tree') {
      for (const side of [-1, 1]) {
        const base = at(between([0.48, 0.72])), a = angle + side * between([0.55, 1.10]);
        const reach = between([0.25, 0.44]) * spread;
        const tip: Vec3 = [base[0] + Math.cos(a) * reach, base[1] + between([0.16, 0.36]), base[2] + Math.sin(a) * reach];
        const mid: Vec3 = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2, (base[2] + tip[2]) / 2];
        stems.push({ from: base, to: mid, radius: 0.014 * thickness, start: 0.57, end: 0.64 }, { from: mid, to: tip, radius: 0.009 * thickness, start: 0.64, end: 0.69 });
        for (const anchor of [mid, tip]) leaves.push({ position: anchor, direction: [Math.cos(a), 0.8, Math.sin(a)], length: between([0.32, 0.45]) * leafScale, width: 0.14 * leafScale, start: 0.72, end: 0.88 });
      }
    }
  }
  const flower = trunkAt(1);
  const petalCount = species === 'vine' ? 5 + Math.floor(random() * 3) : species === 'tree' ? 5 + Math.floor(random() * 3) : 7 + Math.floor(random() * 6);
  for (let p = 0; p < petalCount; p++) {
    const a = phase + p / petalCount * Math.PI * 2;
    petals.push({ position: flower, direction: [Math.cos(a), between([0.15, 0.65]), Math.sin(a)], length: between([0.28, 0.48]) * leafScale * (species === 'tree' ? 0.6 : 1), width: between([0.08, 0.14]) * (species === 'vine' ? 0.65 : 1), start: 0.85 + p * 0.004, end: 0.98 });
  }
  return { seed: seed >>> 0, species, form: form.name, height, hue, branchCount, stems, leaves, petals, flower };
}

/** Stable evenly spaced positions for the demo/benchmark; never more than five. */
export const GARDEN_POSITIONS: readonly Vec3[] = [
  [-1.45, 0, 0.50], [1.45, 0, -0.30], [0.15, 0, -2.05], [-2.50, 0, -1.65], [1.70, 0, 1.90],
];
