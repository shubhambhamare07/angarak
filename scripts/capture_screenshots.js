import puppeteer from 'puppeteer-core';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1672, height: 941, deviceScaleFactor: 1 });

  // 1. Terrain Intelligence
  console.log('Navigating to Terrain Intelligence (http://localhost:3000/terrain)...');
  await page.goto('http://localhost:3000/terrain', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 5000)); // allow 3D Gale Crater to load & render
  await page.screenshot({ path: 'terrain_intelligence_verified_1672x941.png', fullPage: false });
  console.log('Saved terrain_intelligence_verified_1672x941.png');

  // 2. Mission Planner
  console.log('Navigating to Mission Planner (http://localhost:3000/planner)...');
  await page.goto('http://localhost:3000/planner', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 5000)); // allow 3D routes to render
  await page.screenshot({ path: 'mission_planner_verified_1672x941.png', fullPage: false });
  console.log('Saved mission_planner_verified_1672x941.png');

  // 3. Science Explorer
  console.log('Navigating to Science Explorer (http://localhost:3000/science)...');
  await page.goto('http://localhost:3000/science', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 5000)); // allow 3D targets to render
  await page.screenshot({ path: 'science_explorer_verified_1672x941.png', fullPage: false });
  console.log('Saved science_explorer_verified_1672x941.png');

  await browser.close();
  console.log('All screenshots captured successfully!');
}

capture().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
