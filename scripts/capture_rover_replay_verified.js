import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1672, height: 941, deviceScaleFactor: 1 });

  console.log('Navigating to http://localhost:3000/ ...');
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1500));

  console.log('Navigating to /rover-replay ...');
  await page.evaluate(() => {
    window.location.href = '/rover-replay';
  });
  
  console.log('Waiting for 3D terrain meshes to load...');
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  console.log('Terrain loaded!');
  await new Promise((r) => setTimeout(r, 3000));

  // 1. Capture Default: Rover at Pahrump Hills (Sol 2,937) with Follow Rover Camera + Natural Surface Imagery
  await page.screenshot({ path: 'rover_replay_verified_pahrump.png', fullPage: false });
  console.log('Saved rover_replay_verified_pahrump.png');

  // Copy to artifact directory
  const artifactPath = 'C:\\Users\\Shubham\\.gemini\\antigravity\\brain\\cb141289-4847-4cfd-b538-6719ad9f755b\\rover_replay_verified_1672x941.png';
  fs.copyFileSync('rover_replay_verified_pahrump.png', artifactPath);
  console.log('Copied to artifact directory:', artifactPath);

  // 2. Switch floating layer to Slope Map
  console.log('Switching floating layer to Slope Map...');
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text.includes('Slope Map')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: 'rover_replay_verified_slope.png', fullPage: false });
  console.log('Saved rover_replay_verified_slope.png');

  // 3. Switch floating layer to Elevation DEM
  console.log('Switching floating layer to Elevation DEM...');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text.includes('Elevation DEM')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: 'rover_replay_verified_dem.png', fullPage: false });
  console.log('Saved rover_replay_verified_dem.png');

  // 4. Switch floating layer to Evidence Mask
  console.log('Switching floating layer to Evidence Mask...');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text.includes('Evidence Mask')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: 'rover_replay_verified_evidence.png', fullPage: false });
  console.log('Saved rover_replay_verified_evidence.png');

  // 5. Reset to Bradbury Landing (Sol 0)
  console.log('Resetting to Bradbury Landing (Sol 0)...');
  for (const b of buttons) {
    const title = await page.evaluate(el => el.getAttribute('title') || '', b);
    if (title.includes('Reset to Bradbury Landing')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: 'rover_replay_verified_sol0.png', fullPage: false });
  console.log('Saved rover_replay_verified_sol0.png');

  await browser.close();
  console.log('Rover Replay verification completed successfully!');
}

capture().catch((err) => {
  console.error('Error capturing Rover Replay:', err);
  process.exit(1);
});

