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

  console.log('Navigating to /mission ...');
  await page.evaluate(() => {
    window.location.href = '/mission';
  });
  
  console.log('Waiting for 3D terrain meshes to load...');
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  console.log('Terrain loaded!');
  await new Promise((r) => setTimeout(r, 3000));

  // 1. Capture Default: Third-Person View + Astronaut Model + Glowing Route + Life Support Telemetry
  await page.screenshot({ path: 'mission_verified_third_person.png', fullPage: false });
  console.log('Saved mission_verified_third_person.png');

  // Copy to artifact directory
  const artifactPath = 'C:\\Users\\Shubham\\.gemini\\antigravity\\brain\\cb141289-4847-4cfd-b538-6719ad9f755b\\mission_mode_verified_1672x941.png';
  fs.copyFileSync('mission_verified_third_person.png', artifactPath);
  console.log('Copied to artifact directory:', artifactPath);

  // 2. Simulate WASD Character Movement (Hold 'KeyW' for 2.5 seconds)
  console.log('Simulating WASD walk forward (KeyW)...');
  await page.keyboard.down('KeyW');
  await new Promise((r) => setTimeout(r, 2500));
  await page.keyboard.up('KeyW');
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: 'mission_verified_after_walk.png', fullPage: false });
  console.log('Saved mission_verified_after_walk.png');

  // 3. Switch to First Person View Mode
  console.log('Switching to First Person View Mode...');
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text.includes('First Person')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: 'mission_verified_first_person.png', fullPage: false });
  console.log('Saved mission_verified_first_person.png');

  // 4. Switch back to Third Person and switch Floating Layer to Slope Map
  console.log('Switching to Slope Map layer...');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text.includes('Third Person')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 500));

  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text.includes('Slope Map')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: 'mission_verified_slope_layer.png', fullPage: false });
  console.log('Saved mission_verified_slope_layer.png');

  await browser.close();
  console.log('Astronaut Mission Mode verification completed successfully!');
}

capture().catch((err) => {
  console.error('Error capturing Mission Mode:', err);
  process.exit(1);
});

