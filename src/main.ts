import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GrowingPlant } from './plant';
import { GARDEN_POSITIONS, GROWTH_SECONDS, MAX_PLANTS, growthStage, hashSeed, SPECIES, SPECIES_IDS, GENERATOR_VERSION, type SpeciesId } from './generator';
import { environmentAt, clampLantern } from './environment';
import { canFinish, type SessionPhase } from './session';
import './style.css';

import { leafIcon, gardenMarkup } from './interface';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = gardenMarkup;

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const viewport = el('viewport');
const seedInput = el<HTMLInputElement>('seed');
const bloomInput = el<HTMLInputElement>('bloom');
const lightsInput = el<HTMLInputElement>('lights');
const plantButton = el<HTMLButtonElement>('plant');
const windInput = el<HTMLInputElement>('wind');
const daylightInput = el<HTMLInputElement>('daylight');
const speciesInput = el<HTMLSelectElement>('species');
const lanternInput = el<HTMLInputElement>('lantern');
const shadowsInput = el<HTMLInputElement>('shadows');
const responseInput = el<HTMLInputElement>('response');
const lampX = el<HTMLInputElement>('lamp-x'), lampZ = el<HTMLInputElement>('lamp-z');
const menuDialog = el<HTMLDialogElement>('session-menu');
const completeDialog = el<HTMLDialogElement>('complete-dialog');
for (const dialog of [menuDialog, completeDialog]) dialog.addEventListener('cancel', e => e.preventDefault());
menuDialog.showModal();

const setToolsOpen = (open: boolean) => {
  el('garden-tools').hidden = !open;
  el('open-tools').setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('tools-open', open);
  if (open) el('close-tools').focus();
};
el('open-tools').onclick = () => setToolsOpen(el('garden-tools').hidden);
el('close-tools').onclick = () => { setToolsOpen(false); el('open-tools').focus(); };
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !el('garden-tools').hidden && !el<HTMLDialogElement>('help-dialog').open) {
    setToolsOpen(false); el('open-tools').focus();
  }
});

const RELEASE_VERSION = '1.0.0';
const DEFAULT_BLOOM = 0.5;
const SHADOW_MAP_SIZE = 1024;

interface BenchmarkRow { plants: number; species: SpeciesId[]; averageFps: number; p95FrameMs: number; minFps: number; drawCalls: number; triangles: number; frames: number; measuredSeconds: number }
interface BenchmarkReport { version: string; generatorVersion: string; capturedAt: string; userAgent: string; gpu: string; viewport: { width: number; height: number }; pixelRatio: number; workload: string; lantern: { enabled: boolean; x: number; z: number; response: number; shadows: boolean; shadowMapSize: number; shadowFilter: string; shadowRadius: number }; bloom: boolean; bloomControl: number; effectiveBloomStrength: number; lightsPerPlant: number; windStrength: number; daylight: number; growthSeconds: number; targetFps: number; sampleSeconds: number; warmupSeconds: number; results: BenchmarkRow[] }

async function startGarden() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 is unavailable. Open this page in a desktop browser with hardware acceleration enabled.');
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  canvas.setAttribute('aria-hidden', 'true');
  viewport.prepend(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b1718');
  scene.fog = new THREE.FogExp2('#0b1718', 0.055);
  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 80);
  const home = () => { camera.position.set(8.5, 7.3, 10.5); controls.target.set(0, 0.8, 0); controls.update(); };
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 6; controls.maxDistance = 19;
  controls.minPolarAngle = 0.25; controls.maxPolarAngle = Math.PI * 0.47;
  controls.enablePan = false;
  home();
  el('camera-home').onclick = home;
  const hemisphere = new THREE.HemisphereLight('#9dced0', '#25372d', 1.6);
  scene.add(hemisphere);
  const ambient = new THREE.DirectionalLight('#d1e1df', 2.0);
  ambient.position.set(-4, 8, 4); scene.add(ambient);
  const applyEnvironment = () => {
    const env = environmentAt(Number(daylightInput.value));
    (scene.background as THREE.Color).set('#02090c').lerp(new THREE.Color('#6f9296'), Math.pow(env.day, 1.4));
    const fog = scene.fog as THREE.FogExp2;
    fog.color.copy(scene.background as THREE.Color); fog.density = env.fog;
    hemisphere.intensity = env.hemisphere; ambient.intensity = env.sun;
    hemisphere.color.set('#9dced0').lerp(new THREE.Color('#eef5da'), env.day);
    el('wind-value').textContent = `${Math.round(Number(windInput.value) * 100)}%`;
    el('daylight-value').textContent = env.day < 0.1 ? 'Night' : env.day > 0.7 ? 'Day' : 'Dusk';
  };
  windInput.oninput = daylightInput.oninput = applyEnvironment;
  applyEnvironment();

  // One shadowed spotlight keeps the moving lantern affordable (one shadow map).
  const lantern = new THREE.SpotLight('#ffe2ae', 65, 16, 0.95, 0.8, 2);
  lantern.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
  lantern.shadow.radius = 1.8;
  lantern.shadow.camera.near = 0.3; lantern.shadow.camera.far = 16;
  lantern.shadow.bias = -0.00025; lantern.shadow.normalBias = 0.018;
  scene.add(lantern, lantern.target);
  const lanternVisual = new THREE.Group();
  lanternVisual.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe1a6').multiplyScalar(2) })));
  const lanternRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.015, 6, 32), new THREE.MeshBasicMaterial({ color: '#dabc83' }));
  lanternRing.rotation.x = Math.PI / 2; lanternVisual.add(lanternRing); scene.add(lanternVisual);
  const lanternFootprint = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.17, 32), new THREE.MeshBasicMaterial({ color: '#e5c78b', transparent: true, opacity: 0.7, depthWrite: false }));
  lanternFootprint.rotation.x = -Math.PI / 2; scene.add(lanternFootprint);
  let lanternPending = false;
  let lanternPositionUpdates = 0;
  const updateLantern = () => {
    lanternPending = false;
    const [x, z] = clampLantern(Number(lampX.value), Number(lampZ.value));
    const displayedX = x.toFixed(1), displayedZ = z.toFixed(1);
    if (lampX.value !== displayedX) lampX.value = displayedX;
    if (lampZ.value !== displayedZ) lampZ.value = displayedZ;
    if (lantern.position.x !== x || lantern.position.z !== z || lantern.position.y !== 4.3) {
      lantern.position.set(x, 4.3, z);
      lantern.target.position.set(x, 0, z);
      lanternVisual.position.copy(lantern.position);
      lanternFootprint.position.set(x, 0.025, z);
      lanternPositionUpdates++;
    }
    lanternVisual.visible = lanternInput.checked;
    lanternFootprint.visible = lanternInput.checked;
    lantern.intensity = lanternInput.checked ? 65 : 0;
    lantern.castShadow = lanternInput.checked && shadowsInput.checked;
    el('lamp-x-value').textContent = lampX.value; el('lamp-z-value').textContent = lampZ.value;
    el('response-value').textContent = `${Math.round(Number(responseInput.value) * 100)}%`;
  };
  const moveLantern = (x: number, z: number) => { lampX.value = String(x); lampZ.value = String(z); updateLantern(); };
  lampX.oninput = lampZ.oninput = () => { lanternPending = true; };
  responseInput.oninput = () => {
    el('response-value').textContent = `${Math.round(Number(responseInput.value) * 100)}%`;
  };
  lanternInput.onchange = shadowsInput.onchange = updateLantern;
  speciesInput.onchange = () => { el('species-description').textContent = SPECIES[speciesInput.value as SpeciesId].description; };
  updateLantern();

  const soilMaterial = new THREE.MeshStandardMaterial({ color: '#b8c9b9', roughness: 1 });
  // AI texture is optional to initialization: its provenance is documented with the asset.
  const textureURL = `${import.meta.env.BASE_URL}textures/garden-soil.png`;
  new THREE.TextureLoader().load(textureURL, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 3); texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    soilMaterial.map = texture; soilMaterial.needsUpdate = true;
  }, undefined, () => { /* Ground remains functional without the optional asset. */ });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(5.0, 96), soilMaterial);
  ground.receiveShadow = true;
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5, 4.9, 0.33, 96), new THREE.MeshStandardMaterial({ color: '#152320', roughness: 0.94 }));
  plinth.position.y = -0.17; scene.add(plinth);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.02, 0.018, 6, 96), new THREE.MeshBasicMaterial({ color: '#667c65' }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.015; scene.add(rim);

  // Deterministic, instanced surface stones. No individual mesh allocation per stone.
  const stones = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#536358', roughness: 1 }), 100);
  const stoneDummy = new THREE.Object3D();
  for (let i = 0; i < 100; i++) {
    const a = i * 2.39996, r = 1.0 + Math.sqrt(i / 100) * 3.65;
    const s = 0.025 + (i % 7) * 0.006;
    stoneDummy.position.set(Math.cos(a) * r, 0.014, Math.sin(a) * r);
    stoneDummy.rotation.set(i, i * 0.7, i * 0.2); stoneDummy.scale.set(s * 1.4, s * 0.55, s);
    stoneDummy.updateMatrix(); stones.setMatrixAt(i, stoneDummy.matrix);
  }
  scene.add(stones);
  const cursor = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.22, 40), new THREE.MeshBasicMaterial({ color: '#b7e4a5', transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  cursor.rotation.x = -Math.PI / 2; cursor.visible = false; scene.add(cursor);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), DEFAULT_BLOOM, 0.42, 0.98);
  composer.addPass(bloom); composer.addPass(new OutputPass());
  const resize = () => {
    const { width, height } = viewport.getBoundingClientRect();
    camera.aspect = width / height; camera.updateProjectionMatrix();
    renderer.setSize(width, height); composer.setSize(width, height);
  };
  new ResizeObserver(resize).observe(viewport); resize();
  const plants: GrowingPlant[] = [];
  let phase: SessionPhase = 'menu', hasSession = false;
  let inputMode: 'plant' | 'lantern' = 'plant';
  let selected: GrowingPlant | undefined;
  let elapsed = 0, lastTime = performance.now(), lastUi = 0;
  let recentFrames: number[] = [], lastCalls = 0, lastTriangles = 0;
  let benchmarkSamples: number[] | null = null;
  let benchmarkReport: BenchmarkReport | null = null;
  let busy = false, cancelRun: AbortController | null = null;
  let tourStart: number | null = null, tourIndex = -1;
  let noticeTimer: ReturnType<typeof setTimeout>;
  const notify = (message: string) => {
    el('notice').textContent = message; el('notice').classList.add('visible');
    clearTimeout(noticeTimer); noticeTimer = setTimeout(() => el('notice').classList.remove('visible'), 3500);
  };
  let inspectionKey = '';
  const updateUi = () => {
    const full = plants.length >= MAX_PLANTS;
    plantButton.disabled = full || busy || phase !== 'active';
    for (const id of ['benchmark', 'tour', 'clear', 'bloom', 'lights', 'glow', 'seed', 'wind', 'daylight', 'species', 'lantern', 'shadows', 'response', 'lamp-x', 'lamp-z', 'mode-plant', 'mode-lantern', 'workload']) el<HTMLInputElement>(id).disabled = busy || phase !== 'active';
    el<HTMLButtonElement>('menu').disabled = busy || phase !== 'active';
    const mature = canFinish(plants.map(p => p.progress));
    const ready = !busy && phase === 'active' && mature;
    const finish = el<HTMLButtonElement>('finish');
    finish.disabled = !ready;
    finish.classList.toggle('ready', ready);
    el('finish-hint').textContent = !plants.length ? 'Plant a seed to begin.' : mature ? 'Ready to finish.' : 'Finish unlocks after your plants grow.';
    el('session-status').textContent = !plants.length ? 'Plant your first seed' : mature ? 'Your garden is in bloom.' : 'Your plants are growing.';
    el('first-plant-hint').hidden = Boolean(plants.length) || busy;
    el('plant-count').textContent = `${plants.length} / ${MAX_PLANTS}`;
    if (recentFrames.length) el('fps').textContent = String(Math.round(1000 / (recentFrames.reduce((a, b) => a + b, 0) / recentFrames.length)));
    el('draw-calls').textContent = String(lastCalls);
    const nextInspection = JSON.stringify([selected?.group.id, plants.map(p => [p.group.id, growthStage(p.progress), Math.round(p.progress * 100)])]);
    if (nextInspection === inspectionKey) return;
    inspectionKey = nextInspection;
    const focusedCard = (document.activeElement as HTMLElement)?.closest<HTMLElement>('.plant-card')?.dataset.index;
    el('plant-list').innerHTML = plants.length ? plants.map((plant, i) => `<button class="plant-card ${selected === plant ? 'selected' : ''}" data-index="${i}" aria-label="Inspect plant ${i + 1}" aria-pressed="${selected === plant}"><span class="plant-number">0${i + 1}</span><span class="plant-color" style="--plant-color:hsl(${plant.blueprint.hue * 360} 60% 65%)">${leafIcon}</span><span><strong>${SPECIES[plant.blueprint.species].name}</strong><small>${plant.blueprint.form} · ${growthStage(plant.progress)}</small></span><span class="plant-card-progress">${Math.round(plant.progress * 100)}<small>%</small></span></button>`).join('') : '<p class="empty-garden">An open patch of possibility. Plant your first seed.</p>';
    if (focusedCard !== undefined) el('plant-list').querySelector<HTMLElement>(`[data-index="${focusedCard}"]`)?.focus({ preventScroll: true });
    if (selected) {
      const bp = selected.blueprint;
      el('specimen').innerHTML = `<div class="specimen-title"><strong>${SPECIES[bp.species].name} · ${bp.form}</strong><span>${growthStage(selected.progress)}</span></div><div class="growth-track"><i style="width:${selected.progress * 100}%"></i></div><dl><div><dt>Seed hash</dt><dd>${bp.seed}</dd></div><div><dt>Height</dt><dd>${bp.height.toFixed(2)} units</dd></div><div><dt>Branches / leaves</dt><dd>${bp.branchCount} / ${bp.leaves.length}</dd></div><div><dt>Growth</dt><dd>${Math.round(selected.progress * 100)}%</dd></div></dl>`;
    } else el('specimen').innerHTML = '<p>Plant a seed to inspect the rules that make it unique.</p>';
  };
  const setInputMode = (mode: 'plant' | 'lantern') => {
    inputMode = mode;
    el('mode-plant').setAttribute('aria-pressed', String(mode === 'plant'));
    el('mode-lantern').setAttribute('aria-pressed', String(mode === 'lantern'));
    el('tooltip').textContent = mode === 'plant' ? 'Plant here' : 'Move lantern here';
    el('interaction-hint').textContent = mode === 'plant' ? 'Drag to orbit · Scroll to zoom' : 'Click or tap the soil to move the lantern';
    (cursor.material as THREE.MeshBasicMaterial).color.set(mode === 'plant' ? '#b7e4a5' : '#e5c78b');
    cursor.visible = false; el('tooltip').hidden = true;
  };
  el('mode-plant').onclick = () => setInputMode('plant');
  el('mode-lantern').onclick = () => setInputMode('lantern');
  el('plant-list').onclick = e => {
    const card = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-index]');
    if (card) { selected = plants[Number(card.dataset.index)]; updateUi(); }
  };
  const isOpen = (p: THREE.Vector3) => p.length() <= 4.4 && !plants.some(plant => plant.group.position.distanceTo(p) < 1.2);
  const addPlant = (p: THREE.Vector3, seed: string, mature = false, species: SpeciesId = speciesInput.value as SpeciesId) => {
    if (plants.length >= MAX_PLANTS) { notify('Five plants is a full garden. Clear it to start again.'); return false; }
    if (!isOpen(p)) { notify('Give your seed a little more room to grow.'); return false; }
    const plant = new GrowingPlant(hashSeed(seed), p, elapsed - (mature ? GROWTH_SECONDS : 0), species);
    plants.push(plant); scene.add(plant.group); selected = plant;
    updateUi(); return true;
  };
  const advanceSeed = () => {
    const n = Number(seedInput.value);
    if (Number.isSafeInteger(n) && n >= 0 && n < Number.MAX_SAFE_INTEGER) seedInput.value = String(n + 1);
  };
  const plantNext = () => {
    if (busy || phase !== 'active') return;
    setInputMode('plant');
    const seed = seedInput.value.trim();
    if (!seed) { notify('Enter a seed first. A number or a word works.'); seedInput.focus(); return; }
    const pos = GARDEN_POSITIONS.map(p => new THREE.Vector3(...p)).find(isOpen);
    if (pos && addPlant(pos, seed)) { advanceSeed(); notify('A seed takes root. Watch it grow over nine seconds.'); }
    else notify(plants.length >= MAX_PLANTS ? 'Your garden is full: five plants.' : 'Click an open spot on the soil to plant.');
  };
  plantButton.onclick = plantNext;
  viewport.onkeydown = e => { if ((e.target as HTMLElement).closest('button, input, select')) return; if (e.key.toLowerCase() === 'p') { e.preventDefault(); plantNext(); } };
  const clearGarden = () => { plants.forEach(p => p.dispose()); plants.length = 0; selected = undefined; updateUi(); };
  el('clear').onclick = () => { if (!busy && phase === 'active') { clearGarden(); notify('A fresh start. Plant a new possibility.'); } };
  const startSession = () => {
    if (busy) return;
    clearGarden(); phase = 'active'; hasSession = true;
    setToolsOpen(false);
    seedInput.value = '2026'; windInput.value = '0.35'; daylightInput.value = '0.15';
    speciesInput.value = 'crystal'; el('species-description').textContent = SPECIES.crystal.description;
    el<HTMLSelectElement>('workload').value = 'mixed';
    lanternInput.checked = true; shadowsInput.checked = true; responseInput.value = '0.65';
    moveLantern(-2.2, 1.8); setInputMode('plant');
    bloomInput.checked = true; bloom.enabled = true; lightsInput.checked = true; bloom.strength = DEFAULT_BLOOM;
    el<HTMLInputElement>('glow').value = DEFAULT_BLOOM.toFixed(2); el('glow-value').textContent = DEFAULT_BLOOM.toFixed(2);
    clearTimeout(noticeTimer); el('notice').classList.remove('visible');
    el<HTMLDetailsElement>('lab').open = false;
    menuDialog.close(); completeDialog.close();
    applyEnvironment(); home(); lastTime = performance.now(); updateUi(); viewport.focus();
  };
  el('start-garden').onclick = el('restart-garden').onclick = startSession;
  const showMenu = () => {
    if (busy) return;
    const canResume = phase === 'active' && hasSession;
    completeDialog.close(); setToolsOpen(false); phase = 'menu'; updateUi();
    el('resume-garden').hidden = !canResume;
    menuDialog.showModal();
  };
  el('menu').onclick = el('complete-menu').onclick = showMenu;
  el('resume-garden').onclick = () => { phase = 'active'; menuDialog.close(); lastTime = performance.now(); updateUi(); viewport.focus(); };
  el('finish').onclick = () => {
    if (busy || phase !== 'active' || !canFinish(plants.map(p => p.progress))) return;
    phase = 'complete'; setToolsOpen(false); cursor.visible = false; el('tooltip').hidden = true; updateUi();
    el('garden-summary').innerHTML = `<p>${plants.length} ${plants.length === 1 ? 'plant' : 'plants'}, fully grown. A small world shaped by your choices.</p><dl><div><dt>Families</dt><dd>${new Set(plants.map(p => p.blueprint.species)).size} / 3</dd></div><div><dt>Branches / leaves</dt><dd>${plants.reduce((n, p) => n + p.blueprint.branchCount, 0)} / ${plants.reduce((n, p) => n + p.blueprint.leaves.length, 0)}</dd></div><div><dt>Atmosphere</dt><dd>${el('daylight-value').textContent} · ${el('wind-value').textContent} wind</dd></div><div><dt>Lantern response</dt><dd>${lanternInput.checked ? el('response-value').textContent : 'Off'} · shadows ${lantern.castShadow ? 'on' : 'off'}</dd></div></dl><p class="summary-seeds">${plants.map(p => `${SPECIES[p.blueprint.species].name}: ${p.blueprint.seed}`).join(' · ')}</p>`;
    completeDialog.showModal();
  };
  bloomInput.onchange = () => { bloom.enabled = bloomInput.checked; };
  el<HTMLInputElement>('glow').oninput = e => { bloom.strength = Number((e.target as HTMLInputElement).value); el('glow-value').textContent = bloom.strength.toFixed(2); };

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const groundPoint = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.set((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
    const hit = raycaster.intersectObject(ground)[0];
    return hit ? new THREE.Vector3(hit.point.x, 0, hit.point.z) : null;
  };
  let down: { x: number; y: number; dragged: boolean } | null = null;
  canvas.addEventListener('pointerdown', e => { if (e.button === 0) down = { x: e.clientX, y: e.clientY, dragged: false }; });
  canvas.addEventListener('pointerup', e => {
    if (!down || down.dragged || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5 || e.button !== 0) { down = null; return; }
    down = null;
    if (busy || phase !== 'active') return;
    const p = groundPoint(e), seed = seedInput.value.trim();
    if (p && inputMode === 'lantern') {
      moveLantern(p.x, p.z); notify(lanternInput.checked ? 'Lantern moved. Watch the plants lean toward its light.' : 'Lantern position set. Turn Lantern on to see its effect.'); return;
    }
    if (!seed) { notify('Enter a seed before planting.'); return; }
    if (p && addPlant(p, seed)) { advanceSeed(); notify('Seed planted. Sprout → stem → branches → leaves.'); }
  });
  canvas.addEventListener('pointermove', e => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.dragged = true;
    const p = groundPoint(e), valid = p && (inputMode === 'lantern' || isOpen(p) && plants.length < MAX_PLANTS) && !busy && phase === 'active';
    cursor.visible = Boolean(valid);
    el('tooltip').hidden = !valid;
    canvas.style.cursor = valid ? 'crosshair' : 'grab';
    if (valid && p) {
      cursor.position.set(p.x, 0.025, p.z);
      const rect = viewport.getBoundingClientRect();
      el('tooltip').style.left = `${e.clientX - rect.left + 15}px`;
      el('tooltip').style.top = `${e.clientY - rect.top - 38}px`;
    }
  });
  canvas.addEventListener('pointerleave', () => { cursor.visible = false; el('tooltip').hidden = true; down = null; });
  canvas.addEventListener('pointercancel', () => { down = null; cursor.visible = false; el('tooltip').hidden = true; });

  const wait = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
    const abort = () => { clearTimeout(timer); reject(new DOMException('Cancelled', 'AbortError')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, ms);
    if (signal.aborted) abort(); else signal.addEventListener('abort', abort, { once: true });
  });
  const setBusy = (value: boolean) => {
    busy = value;
    cursor.visible = false; el('tooltip').hidden = true;
    el('stop').hidden = !value; updateUi();
  };
  const gpuExtension = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = gpuExtension ? String(gl.getParameter(gpuExtension.UNMASKED_RENDERER_WEBGL)) : 'Not exposed by browser';
  const renderResults = () => {
    const rows = benchmarkReport?.results ?? [];
    el('benchmark-results').innerHTML = rows.length ? `<table><thead><tr><th>Plants</th><th>Avg FPS</th><th>p95 frame</th><th>Draw calls</th><th>60 FPS target</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.plants} / 5</td><td>${r.averageFps.toFixed(1)}</td><td>${r.p95FrameMs.toFixed(1)} ms</td><td>${r.drawCalls}</td><td>${r.averageFps >= 59 ? 'Near target' : 'Below target'}</td></tr>`).join('')}</tbody></table>` : '';
  };
  const runBenchmark = async (signal: AbortSignal) => {
    bloomInput.checked = true; bloom.enabled = true; lightsInput.checked = true;
    bloom.strength = DEFAULT_BLOOM; el<HTMLInputElement>('glow').value = DEFAULT_BLOOM.toFixed(2); el('glow-value').textContent = DEFAULT_BLOOM.toFixed(2);
    const workload = el<HTMLSelectElement>('workload').value;
    benchmarkReport = { version: RELEASE_VERSION, generatorVersion: GENERATOR_VERSION, capturedAt: new Date().toISOString(), userAgent: navigator.userAgent, gpu, viewport: { width: canvas.clientWidth, height: canvas.clientHeight }, pixelRatio: renderer.getPixelRatio(), workload, lantern: { enabled: lanternInput.checked, x: lantern.position.x, z: lantern.position.z, response: Number(responseInput.value), shadows: lantern.castShadow, shadowMapSize: SHADOW_MAP_SIZE, shadowFilter: 'PCF', shadowRadius: lantern.shadow.radius }, bloom: true, bloomControl: DEFAULT_BLOOM, effectiveBloomStrength: DEFAULT_BLOOM * (1 - Number(daylightInput.value) * 0.7), lightsPerPlant: 1, windStrength: Number(windInput.value), daylight: Number(daylightInput.value), growthSeconds: GROWTH_SECONDS, targetFps: 60, sampleSeconds: 8, warmupSeconds: 10, results: [] };
    el<HTMLButtonElement>('download').disabled = true; renderResults();
    for (const count of [1, 3, 5]) {
      clearGarden();
      for (let i = 0; i < count; i++) addPlant(new THREE.Vector3(...GARDEN_POSITIONS[i]), String(2026 + i), false, workload === 'tree' ? 'tree' : SPECIES_IDS[i % SPECIES_IDS.length]);
      el('benchmark-status').textContent = `${count} plant${count > 1 ? 's' : ''}: growing and warming up for 10 seconds…`;
      await wait(10000, signal);
      benchmarkSamples = [];
      el('benchmark-status').textContent = `${count} plant${count > 1 ? 's' : ''}: measuring actual frames for 8 seconds…`;
      await wait(8000, signal);
      const samples = benchmarkSamples; benchmarkSamples = null;
      if (!samples.length) throw new Error('No visible frames were measured. Keep this browser tab visible during the test.');
      const sorted = [...samples].sort((a, b) => a - b);
      const ms = samples.reduce((a, b) => a + b, 0);
      benchmarkReport.results.push({ plants: count, species: plants.map(p => p.blueprint.species), averageFps: samples.length / ms * 1000, p95FrameMs: sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))], minFps: 1000 / Math.max(...samples), drawCalls: lastCalls, triangles: lastTriangles, frames: samples.length, measuredSeconds: ms / 1000 });
      renderResults();
    }
    el<HTMLButtonElement>('download').disabled = false;
    el('benchmark-status').textContent = 'Complete. Export the measurements with browser, GPU, viewport, and rendering settings.';
    return benchmarkReport;
  };
  el('benchmark').onclick = async () => {
    if (busy || phase !== 'active') return;
    cancelRun = new AbortController(); setBusy(true);
    try { await runBenchmark(cancelRun.signal); }
    catch (error) { el('benchmark-status').textContent = error instanceof DOMException && error.name === 'AbortError' ? 'Test stopped. Run again to collect a complete result.' : String(error); }
    finally { benchmarkSamples = null; setBusy(false); cancelRun = null; }
  };
  el('download').onclick = () => {
    if (!benchmarkReport) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(benchmarkReport, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'lumina-garden-benchmark.json'; a.click(); URL.revokeObjectURL(url);
  };
  el('stop').onclick = () => { cancelRun?.abort(); };
  document.addEventListener('visibilitychange', () => {
    // Background throttling cannot be a valid stress-test sample.
    if (document.hidden && busy) { cancelRun?.abort(); notify('Test stopped because the tab was hidden. Keep it visible to measure performance.'); }
    lastTime = performance.now(); recentFrames = [];
  });
  const chapters = [
    { at: 0, title: 'A garden grown from rules.', text: 'LuminaGarden · Kartik Patel & Safa Akbar. Feature Complete 06 connects three plant families, growth, wind, a movable lantern, light response, and soft shadows in one complete garden loop.' },
    { at: 10, title: '01 / A seed takes root.', text: 'One seed becomes a sprout. Connected stem segments extend from their bases in sequence; the whole plant is never scaled as a single object.' },
    { at: 20, title: 'Branches first. Leaves next.', text: 'Branch angles follow a golden-angle distribution. Length, height, branch count, leaf placement, and color vary inside constrained ranges.' },
    { at: 30, title: '02 / Same rules, different seeds.', text: 'A second seed produces a different height, structure, and hue. Entering the same seed again reproduces the same geometry.' },
    { at: 42, title: 'Light lives in the leaves.', text: 'The custom leaf GLSL strengthens emission along the central vein and toward the tip. Repeated stems, leaves, and petals use instanced geometry.' },
    { at: 52, title: '03 / Bloom switched off.', text: 'The leaves still emit light, and colored point lights still illuminate the soil. Without post-processing, the soft halo disappears.' },
    { at: 61, title: 'Bloom switched on.', text: 'UnrealBloomPass extracts bright pixels and blurs them into a halo. OutputPass applies tone mapping and color-space conversion.' },
    { at: 69, title: 'Plant lights switched off.', text: 'The glowing materials remain visible. Colored light on the ground fades because each plant’s point light is disabled.' },
    { at: 77, title: '04 / Measure the real scene.', text: 'The stress test compares one, three, and five plants. Bloom stays enabled and each plant has its own point light. The maximum is five plants.' },
    { at: 96, title: 'One → three → five plants.', text: 'Each level gets ten seconds for growth and shader warm-up, followed by eight seconds of measured animation frames. The live lab shows the actual results.' },
    { at: 115, title: 'Five plants. Five colored lights.', text: 'This is the requested workload limit. Frame time and draw calls expose the cost of bloom and additional lights. Results are specific to this GPU and viewport.' },
    { at: 138, title: 'A connected garden experience.', text: 'The feature-complete build integrates varied silhouettes within three families, lantern-driven bending, wind, shadows, and day/night. The five-plant limit and start/grow/finish/restart loop remain intact.' },
  ];
  const runTour = async () => {
    if (busy || phase !== 'active') return;
    cancelRun = new AbortController(); const signal = cancelRun.signal;
    setBusy(true); home(); clearGarden(); document.body.classList.add('demo-mode');
    el<HTMLDetailsElement>('lab').open = true;
    el('demo-overlay').hidden = false; tourStart = performance.now(); tourIndex = -1;
    bloom.enabled = true; bloomInput.checked = true; lightsInput.checked = true;
    try {
      await wait(10000, signal); addPlant(new THREE.Vector3(...GARDEN_POSITIONS[0]), '2026');
      await wait(20000, signal); addPlant(new THREE.Vector3(...GARDEN_POSITIONS[1]), '2027', false, 'tree');
      await wait(12000, signal); addPlant(new THREE.Vector3(...GARDEN_POSITIONS[2]), '2028', false, 'vine');
      await wait(10000, signal); bloom.enabled = false; bloomInput.checked = false;
      await wait(9000, signal); bloom.enabled = true; bloomInput.checked = true;
      await wait(8000, signal); lightsInput.checked = false;
      await wait(8000, signal); lightsInput.checked = true;
      await wait(5000, signal); await runBenchmark(signal);
      await wait(14000, signal);
      notify('Guided demo complete. Benchmark results are ready to export.');
    } catch (error) {
      el('benchmark-status').textContent = error instanceof DOMException && error.name === 'AbortError' ? 'Guided demo stopped.' : String(error);
    } finally {
      tourStart = null; benchmarkSamples = null; el('demo-overlay').hidden = true; document.body.classList.remove('demo-mode'); setBusy(false); cancelRun = null;
    }
  };
  el('tour').onclick = runTour;
  const animate = (now: number) => {
    if (lanternPending) updateLantern();
    const frameMs = now - lastTime; lastTime = now;
    if (!document.hidden) {
      if (phase === 'active') elapsed += frameMs / 1000;
      if (frameMs > 0) { recentFrames.push(frameMs); if (recentFrames.length > 120) recentFrames.shift(); benchmarkSamples?.push(frameMs); }
    }
    const daylight = Number(daylightInput.value);
    const lightResponse = { x: lantern.position.x, z: lantern.position.z, strength: lanternInput.checked ? Number(responseInput.value) : 0 };
    plants.forEach(p => p.update(elapsed, lightsInput.checked, GROWTH_SECONDS, Number(windInput.value), daylight, lightResponse));
    bloom.strength = Number(el<HTMLInputElement>('glow').value) * (1 - daylight * 0.7);
    controls.update(); renderer.info.reset(); composer.render();
    lastCalls = renderer.info.render.calls; lastTriangles = renderer.info.render.triangles;
    if (tourStart !== null) {
      const seconds = (now - tourStart) / 1000;
      const index = chapters.findLastIndex(c => c.at <= seconds);
      if (index !== tourIndex) {
        tourIndex = index; el('demo-chapter').textContent = `LUMINA GARDEN / FEATURE COMPLETE 06 · ${String(index + 1).padStart(2, '0')} / ${chapters.length}`;
        el('demo-title').textContent = chapters[index].title; el('demo-text').textContent = chapters[index].text;
      }
      el('demo-progress').style.width = `${Math.min(100, seconds / 150 * 100)}%`;
    }
    if (now - lastUi > 250) { updateUi(); lastUi = now; }
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
  el('loading').remove(); updateUi();
  el<HTMLButtonElement>('start-garden').disabled = false;
  el('start-garden').textContent = 'Start garden';
  // Read-only diagnostics for smoke tests and captured evidence; no external service.
  Object.defineProperty(window, '__lumina', { value: {
    get plantCount() { return plants.length; },
    get phase() { return phase; },
    get version() { return RELEASE_VERSION; },
    get lanternPositionUpdates() { return lanternPositionUpdates; },
    get generatorVersion() { return GENERATOR_VERSION; },
    get forms() { return plants.map(p => p.blueprint.form); },
    get species() { return plants.map(p => p.blueprint.species); },
    get inputMode() { return inputMode; },
    get lantern() { return { x: lantern.position.x, z: lantern.position.z, enabled: lanternInput.checked, shadows: lantern.castShadow }; },
    get lightResponses() { return plants.map(p => p.lightResponse); },
    get windStrength() { return Number(windInput.value); },
    get daylight() { return Number(daylightInput.value); },
    get elapsed() { return elapsed; },
    get lightPositions() { return plants.map(p => p.light.position.toArray()); },
    get geometryCount() { return renderer.info.memory.geometries; },
    get shaderPrograms() { return renderer.info.programs?.length; },
    get growingCount() { return plants.filter(p => p.progress < 1).length; },
    get seeds() { return plants.map(p => p.blueprint.seed); },
    get benchmark() { return benchmarkReport; },
    get busy() { return busy; },
    get gpu() { return gpu; },
    get pointLights() { return plants.length; },
    get bloomEnabled() { return bloom.enabled; },
  } });
}

const dialog = el<HTMLDialogElement>('help-dialog');
el('help').onclick = () => dialog.showModal();
el('close-help').onclick = el('help-done').onclick = () => dialog.close();
startGarden().catch(error => {
  el('loading').innerHTML = `<strong>The garden couldn’t start.</strong><p></p>`;
  el('loading').querySelector('p')!.textContent = error instanceof Error ? error.message : String(error);
  plantButton.disabled = true;
  el('start-error').hidden = false;
  el('start-error').textContent = error instanceof Error ? error.message : String(error);
  el('start-garden').textContent = 'WebGL2 required';
  for (const id of ['benchmark', 'tour', 'clear', 'camera-home']) el<HTMLButtonElement>(id).disabled = true;
  console.error(error);
});
