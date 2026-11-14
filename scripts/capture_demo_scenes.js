import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const OUT_DIR = 'demo-output/raw_scenes';
fs.mkdirSync(OUT_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function captureScenes() {
  console.log('Launching headless Chrome at 1920x1080...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--window-size=1920,1080'
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

  // Helper to remove any NASA logo everywhere per user prompt: "dont use nasa logo anywhere"
  async function stripNasaLogos() {
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.id = 'strip-nasa-style';
      style.innerHTML = `
        img[src*="nasa"], img[src*="NASA"] { display: none !important; }
      `;
      document.head.appendChild(style);
    });
  }

  // ==========================================
  // SCENE 1: HOME SCREEN (0:00 - 2:00)
  // ==========================================
  console.log('\n--- Capturing Scene 1: Home Screen ---');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });
  await stripNasaLogos();
  await sleep(1500);
  await page.screenshot({ path: `${OUT_DIR}/scene1_home.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene1_home.jpg');

  // ==========================================
  // SCENE 2: EXPLORE MARS (2:00 - 5:00)
  // ==========================================
  console.log('\n--- Capturing Scene 2: Explore Mars ---');
  await page.goto('http://localhost:3000/explore', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await stripNasaLogos();
  await sleep(2500);
  
  // Capture global globe
  await page.screenshot({ path: `${OUT_DIR}/scene2_explore_global.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene2_explore_global.jpg');

  // Rotate globe slightly or click Gale Crater in sidebar
  console.log('Selecting Gale Crater in Explore...');
  await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('button, div'));
    const galeBtn = items.find(el => el.textContent && el.textContent.includes('Gale Crater') && el.textContent.includes('MSL Curiosity'));
    if (galeBtn) galeBtn.click();
  });
  await sleep(2000);
  await page.screenshot({ path: `${OUT_DIR}/scene2_explore_gale.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene2_explore_gale.jpg');

  // Click Regional Mode if available
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const regBtn = btns.find(b => b.textContent && b.textContent.includes('Regional Mode'));
    if (regBtn) regBtn.click();
  });
  await sleep(2000);
  await page.screenshot({ path: `${OUT_DIR}/scene2_explore_regional.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene2_explore_regional.jpg');

  // ==========================================
  // SCENE 3: TERRAIN INTELLIGENCE (5:00 - 8:00)
  // ==========================================
  console.log('\n--- Capturing Scene 3: Terrain Intelligence ---');
  await page.goto('http://localhost:3000/terrain', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await stripNasaLogos();
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  await sleep(2000);

  // Capture natural surface
  await page.screenshot({ path: `${OUT_DIR}/scene3_terrain_surface.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene3_terrain_surface.jpg');

  // Switch to Elevation DEM
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const demBtn = btns.find(b => b.textContent && b.textContent.includes('Elevation DEM'));
    if (demBtn) demBtn.click();
  });
  await sleep(1500);
  await page.screenshot({ path: `${OUT_DIR}/scene3_terrain_dem.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene3_terrain_dem.jpg');

  // Switch to Slope Map
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const slopeBtn = btns.find(b => b.textContent && b.textContent.includes('Slope Map'));
    if (slopeBtn) slopeBtn.click();
  });
  await sleep(1500);
  await page.screenshot({ path: `${OUT_DIR}/scene3_terrain_slope.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene3_terrain_slope.jpg');

  // Switch to Terrain Evidence Mask
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const evBtn = btns.find(b => b.textContent && (b.textContent.includes('Evidence') || b.textContent.includes('TEM')));
    if (evBtn) evBtn.click();
  });
  await sleep(1500);
  await page.screenshot({ path: `${OUT_DIR}/scene3_terrain_evidence.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene3_terrain_evidence.jpg');

  // Click on terrain canvas for point analysis
  const canvasBox = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { x: r.left + r.width * 0.52, y: r.top + r.height * 0.48 };
  });
  if (canvasBox) {
    await page.mouse.click(canvasBox.x, canvasBox.y);
    await sleep(1000);
    await page.screenshot({ path: `${OUT_DIR}/scene3_terrain_sampled.jpg`, type: 'jpeg', quality: 95 });
    console.log('Saved scene3_terrain_sampled.jpg');
  }

  // ==========================================
  // SCENE 4: MISSION PLANNER (8:00 - 11:00)
  // ==========================================
  console.log('\n--- Capturing Scene 4: Mission Planner ---');
  await page.goto('http://localhost:3000/planner', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await stripNasaLogos();
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  await sleep(2500);

  // Capture default planner view with glowing routes
  await page.screenshot({ path: `${OUT_DIR}/scene4_planner_routes.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene4_planner_routes.jpg');

  // Select Route B or C
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const rBtn = btns.find(b => b.textContent && b.textContent.includes('Route B'));
    if (rBtn) rBtn.click();
  });
  await sleep(1200);
  await page.screenshot({ path: `${OUT_DIR}/scene4_planner_route_b.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene4_planner_route_b.jpg');

  // Select Route C (Balanced)
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const rBtn = btns.find(b => b.textContent && (b.textContent.includes('Route C') || b.textContent.includes('Balanced')));
    if (rBtn) rBtn.click();
  });
  await sleep(1200);
  await page.screenshot({ path: `${OUT_DIR}/scene4_planner_route_c.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene4_planner_route_c.jpg');

  // ==========================================
  // SCENE 5: SCIENCE EXPLORER (11:00 - 13:00)
  // ==========================================
  console.log('\n--- Capturing Scene 5: Science Explorer ---');
  await page.goto('http://localhost:3000/science', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await stripNasaLogos();
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  await sleep(2500);

  // Capture science pins
  await page.screenshot({ path: `${OUT_DIR}/scene5_science_overview.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene5_science_overview.jpg');

  // Select a target like Boxwork Area or Pahrump Hills
  await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('tr, div[role="button"], button'));
    const targetEl = rows.find(el => el.textContent && (el.textContent.includes('Boxwork') || el.textContent.includes('Yellowknife')));
    if (targetEl) targetEl.click();
  });
  await sleep(1500);
  await page.screenshot({ path: `${OUT_DIR}/scene5_science_detail.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene5_science_detail.jpg');

  // ==========================================
  // SCENE 6: CURIOSITY ROVER REPLAY (13:00 - 16:00)
  // ==========================================
  console.log('\n--- Capturing Scene 6: Curiosity Rover Replay ---');
  await page.goto('http://localhost:3000/rover-replay', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await stripNasaLogos();
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  await sleep(2500);

  // Capture initial rover position
  await page.screenshot({ path: `${OUT_DIR}/scene6_rover_initial.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene6_rover_initial.jpg');

  // Click Play Replay
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const playBtn = btns.find(b => b.textContent && b.textContent.includes('Play'));
    if (playBtn) playBtn.click();
  });
  
  // Capture sequence of rover advancing along Mount Sharp traverse
  for (let step = 1; step <= 5; step++) {
    await sleep(900);
    await page.screenshot({ path: `${OUT_DIR}/scene6_rover_moving_${step}.jpg`, type: 'jpeg', quality: 95 });
    console.log(`Saved scene6_rover_moving_${step}.jpg`);
  }

  // ==========================================
  // SCENE 7: ASTRONAUT MISSION MODE (16:00 - 20:00)
  // ==========================================
  console.log('\n--- Capturing Scene 7: Astronaut Mission Mode ---');
  await page.goto('http://localhost:3000/mission', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await stripNasaLogos();
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  await sleep(2500);

  // Capture standing astronaut on terrain
  await page.screenshot({ path: `${OUT_DIR}/scene7_mission_ready.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene7_mission_ready.jpg');

  // Click "Start Mission"
  console.log('Starting Astronaut Mission...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const startBtn = btns.find(b => b.textContent && b.textContent.includes('Start Mission'));
    if (startBtn) startBtn.click();
  });

  // Capture multi-step walking animation sequence with dynamic HUD
  for (let walkStep = 1; walkStep <= 8; walkStep++) {
    await sleep(800);
    await page.screenshot({ path: `${OUT_DIR}/scene7_mission_walk_${walkStep}.jpg`, type: 'jpeg', quality: 95 });
    console.log(`Saved scene7_mission_walk_${walkStep}.jpg`);
  }

  // Switch to First Person Mode briefly
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const fpBtn = btns.find(b => b.textContent && b.textContent.includes('First Person'));
    if (fpBtn) fpBtn.click();
  });
  await sleep(1200);
  await page.screenshot({ path: `${OUT_DIR}/scene7_mission_first_person.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene7_mission_first_person.jpg');

  // Switch back to Third Person Mode
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const tpBtn = btns.find(b => b.textContent && b.textContent.includes('Third Person'));
    if (tpBtn) tpBtn.click();
  });
  await sleep(800);

  // ==========================================
  // SCENE 8: DATA & SOURCES (20:00 - 22:00)
  // ==========================================
  console.log('\n--- Capturing Scene 8: Data & Sources ---');
  await page.goto('http://localhost:3000/data', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await stripNasaLogos();
  await sleep(2500);

  // Capture dataset table & cards
  await page.screenshot({ path: `${OUT_DIR}/scene8_data_catalogue.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene8_data_catalogue.jpg');

  // Select a dataset in the table
  await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('tr'));
    if (rows.length > 2) rows[2].click();
  });
  await sleep(1200);
  await page.screenshot({ path: `${OUT_DIR}/scene8_data_detail.jpg`, type: 'jpeg', quality: 95 });
  console.log('Saved scene8_data_detail.jpg');

  await browser.close();
  console.log('\n=== All interactive scene captures completed successfully! ===');
}

captureScenes().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
