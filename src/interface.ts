import { SPECIES, SPECIES_IDS } from './generator';

export const leafIcon = `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 27V14M16 21C6 21 6 10 6 10c10 0 10 11 10 11Zm0-6C16 5 26 5 26 5c0 10-10 10-10 10Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const gardenMarkup = `
  <main class="garden-panel" aria-label="Interactive 3D garden">
    <div id="viewport" tabindex="0" role="application" aria-label="3D garden. Click open soil or press P to plant. Drag to orbit; scroll to zoom.">
      <div id="loading" role="status">Preparing your quiet corner…</div>
      <div class="scene-heading"><span class="eyebrow">YOUR SMALL, LIVING WORLD</span><h1 id="session-status">Plant your first seed</h1></div>
      <div class="garden-strip"><div class="garden-strip-actions"><span><strong id="plant-count">0 / 5</strong> plants</span><button id="finish" class="secondary-button" aria-describedby="finish-hint" disabled>Finish garden</button></div><span id="finish-hint" class="finish-hint">Plant a seed to begin.</span></div>
      <div id="tooltip" class="ground-tooltip" hidden>Plant here</div>
      <div id="notice" class="notice" role="status" aria-live="polite"></div>
      <div class="plant-dock">
        <div class="scene-actions" role="group" aria-label="Ground click action"><button id="mode-plant" aria-pressed="true">Plant seeds</button><button id="mode-lantern" aria-pressed="false">Move lantern</button></div>
        <div class="seed-controls"><label for="species" class="sr-only">Plant family</label><select id="species">${SPECIES_IDS.map(id => `<option value="${id}">${SPECIES[id].name}</option>`).join('')}</select><button id="plant" class="primary-button" disabled>＋ Plant a seed</button></div>
        <p id="species-description" class="family-description">${SPECIES.crystal.description}</p><p id="first-plant-hint" class="first-plant-hint">Choose a family, then select Plant a seed or click open soil.</p>
      </div>
      <div class="viewport-tools"><span id="interaction-hint">Drag to orbit · Scroll to zoom</span><button id="camera-home" class="quiet-button">Reset view</button></div>
      <div id="demo-overlay" class="demo-overlay" hidden><span id="demo-chapter"></span><h3 id="demo-title"></h3><p id="demo-text"></p><div class="demo-progress"><i id="demo-progress"></i></div></div>
      <button id="stop" class="stop-button" hidden>Stop demo / test</button>
    </div>
  </main>
  <header class="topbar">
    <a class="brand" href="./" aria-label="LuminaGarden home">${leafIcon}<span>Lumina<span class="brand-light">Garden</span></span></a>
    <div class="header-actions"><button id="help" class="quiet-button">Guide</button><button id="open-tools" class="secondary-button" aria-expanded="false" aria-controls="garden-tools">Garden tools</button><button id="menu" class="quiet-button">Menu</button></div>
  </header>
  <aside id="garden-tools" class="tools-panel" aria-labelledby="tools-title" hidden>
    <div class="tools-heading"><div><span class="eyebrow">MAKE IT YOURS</span><h2 id="tools-title">Garden tools</h2></div><button id="close-tools" class="icon-button" aria-label="Close garden tools">×</button></div>
    <section class="environment-section" aria-label="Atmosphere controls">
      <label class="slider-label" for="wind">Breeze <output id="wind-value">35%</output></label><input id="wind" type="range" min="0" max="1" step="0.05" value="0.35" aria-describedby="wind-help" /><p class="slider-help" id="wind-help">Stronger breeze makes stems and leaves sway farther.</p>
      <label class="slider-label" for="daylight">Time of day <output id="daylight-value">Dusk</output></label><input id="daylight" type="range" min="0" max="1" step="0.05" value="0.15" aria-describedby="daylight-help" /><p class="slider-help" id="daylight-help">Move toward Day to brighten the garden and soften the glow.</p>
    </section>
    <details id="seed-controls" open><summary>Seed &amp; garden</summary><div class="detail-content">
      <label for="seed">Seed <span>A word or a number</span></label><input id="seed" type="text" value="2026" maxlength="64" autocomplete="off" spellcheck="false" />
      <p class="control-note">New seeds change the silhouette. The same seed and family replay the same plant in this build.</p>
      <button id="clear" class="quiet-button">Clear garden</button>
    </div></details>
    <details id="lantern-controls" open><summary>Lantern</summary><div class="detail-content">
      <p class="control-note">Choose Move lantern in the garden, then click the soil. Or use these sliders.</p>
      <label class="toggle-row" for="lantern">Lantern on<input id="lantern" type="checkbox" checked role="switch" /></label>
      <label class="slider-label" for="lamp-x">Left / right <output id="lamp-x-value">−2.2</output></label><input id="lamp-x" type="range" min="-4" max="4" step="0.1" value="-2.2" aria-describedby="lamp-x-help" /><p class="slider-help" id="lamp-x-help">Slide to move the lantern left or right across the soil.</p>
      <label class="slider-label" for="lamp-z">Back / front <output id="lamp-z-value">1.8</output></label><input id="lamp-z" type="range" min="-4" max="4" step="0.1" value="1.8" aria-describedby="lamp-z-help" /><p class="slider-help" id="lamp-z-help">Slide to move the lantern toward or away from you.</p>
      <label class="slider-label" for="response">Lean toward light <output id="response-value">65%</output></label><input id="response" type="range" min="0" max="1" step="0.05" value="0.65" aria-describedby="response-help" /><p class="slider-help" id="response-help">Turn this up to make plants lean farther toward the lantern.</p>
      <label class="toggle-row" for="shadows">Soft shadows<input id="shadows" type="checkbox" checked role="switch" /></label>
    </div></details>
    <details id="render-controls"><summary>Glow &amp; rendering</summary><div class="detail-content">
      <label class="toggle-row" for="bloom">Bloom halo<input id="bloom" type="checkbox" checked role="switch" /></label>
      <label class="toggle-row" for="lights">Colored plant lights<input id="lights" type="checkbox" checked role="switch" /></label>
      <label class="slider-label" for="glow">Glow intensity <output id="glow-value">0.50</output></label><input id="glow" type="range" min="0" max="1.5" step="0.05" value="0.50" aria-describedby="glow-help" /><p class="slider-help" id="glow-help">Adjust the soft halo around bright leaves and petals.</p>
    </div></details>
    <details id="plant-inspection" open><summary>Your plants</summary><div class="detail-content"><div class="plant-list" id="plant-list" aria-label="Plants in this garden"></div><div id="specimen" class="specimen"></div></div></details>
    <details class="lab" id="lab"><summary>Performance lab <span class="lab-metrics"><b id="fps">—</b> FPS</span></summary><div class="detail-content">
      <p class="control-note">A diagnostic that replaces your garden. Measures 1, 3, then 5 plants, with 10s growth/warm-up and 8s of frame samples at each level. Keep this tab visible.</p>
      <label for="workload">Workload</label><select id="workload"><option value="mixed">Mixed families</option><option value="tree">Glowing Tree stress</option></select>
      <div class="lab-actions"><button id="benchmark" class="secondary-button">Run stress test</button><button id="download" class="quiet-button" disabled>Export results</button><button id="tour" class="quiet-button">Guided demo · 150s</button></div>
      <p id="benchmark-status" role="status">60 FPS target. Results depend on device and viewport.</p><p class="control-note"><b id="draw-calls">—</b> draw calls</p><div id="benchmark-results"></div>
    </div></details>
    <p class="tools-credit">Kartik Patel &amp; Safa Akbar · Final release</p>
  </aside>
  <dialog id="session-menu" class="game-dialog" aria-labelledby="menu-title">
    <div class="eyebrow">LUMINA GARDEN</div><div class="menu-icon">${leafIcon}</div>
    <h2 id="menu-title">A little light.<br><em>A garden of your own.</em></h2>
    <p>Grow a small, glowing garden. No score, no rush. Finish whenever all your plants are in bloom.</p>
    <ol class="menu-steps"><li><strong>Plant</strong><span>Choose a family. Click open soil or Plant a seed. Grow up to five.</span></li><li><strong>Shape</strong><span>Move lantern, then click the soil to guide the light. Garden tools holds the breeze and time of day.</span></li><li><strong>Finish</strong><span>Each plant grows for nine seconds. Once all have matured, Finish garden opens your summary.</span></li></ol>
    <p class="menu-controls">Drag to orbit · Scroll to zoom · P to plant</p><p id="start-error" role="alert" hidden></p>
    <button id="start-garden" class="primary-button" disabled>Preparing the garden…</button><button id="resume-garden" class="quiet-button" hidden>Return to your garden</button><small>Kartik Patel &amp; Safa Akbar</small>
  </dialog>
  <dialog id="complete-dialog" class="game-dialog" aria-labelledby="complete-title"><div class="eyebrow">A LITTLE WORLD, MADE BY YOU</div><div class="menu-icon">${leafIcon}</div><h2 id="complete-title">Your garden<br><em>is in full bloom.</em></h2><div id="garden-summary"></div><button id="restart-garden" class="primary-button">Grow another garden</button><button id="complete-menu" class="quiet-button">Return to menu</button></dialog>
  <dialog id="help-dialog" class="game-dialog" aria-labelledby="guide-title"><button id="close-help" class="dialog-close icon-button" aria-label="Close guide">×</button><div class="eyebrow">A SMALL FIELD GUIDE</div><h2 id="guide-title">Give a seed<br><em>a place to grow.</em></h2><p>Choose a family at the bottom of the garden. Click open soil or Plant a seed. Seeds automatically change after planting; you can replay a seed in Garden tools.</p><p>Switch to Move lantern and click the soil to move its light. Plants gently lean toward it while their shadows follow. Switch back to Plant seeds to grow more.</p><p>Garden tools holds breeze, time of day, glow, light settings, plant details, and the optional performance lab. Drag the garden to orbit; scroll to zoom.</p><p>Wait for every plant to mature, then choose Finish garden. Grow another garden restores the defaults. A garden holds at most five plants.</p><button id="help-done" class="primary-button">Back to the garden</button></dialog>
`;
