import puppeteer from 'puppeteer-core';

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
  await new Promise((r) => setTimeout(r, 2000));

  console.log('Navigating to /planner ...');
  await page.evaluate(() => {
    window.location.href = '/planner';
  });
  console.log('Waiting for 3D terrain meshes to load...');
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  console.log('Terrain loaded!');
  await new Promise((r) => setTimeout(r, 2000));

  // 1. Capture Default: Natural Surface Imagery + Route C Selected + 3D Markers
  await page.screenshot({ path: 'planner_verified_default_surface.png', fullPage: false });
  console.log('Saved planner_verified_default_surface.png');

  // 2. Select Route A (Shortest)
  console.log('Selecting Route A...');
  const routeCards = await page.$$('div.cursor-pointer');
  for (const card of routeCards) {
    const text = await page.evaluate(el => el.textContent, card);
    if (text.includes('ROUTE A') || text.includes('Shortest') || text.includes('Route A')) {
      await card.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: 'planner_verified_route_a.png', fullPage: false });
  console.log('Saved planner_verified_route_a.png');

  // 3. Select Route B (Lower Slope)
  console.log('Selecting Route B...');
  for (const card of routeCards) {
    const text = await page.evaluate(el => el.textContent, card);
    if (text.includes('ROUTE B') || text.includes('Lower Slope') || text.includes('Route B')) {
      await card.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: 'planner_verified_route_b.png', fullPage: false });
  console.log('Saved planner_verified_route_b.png');

  // 4. Select Route C again and switch Floating Surface Layer to Elevation DEM
  for (const card of routeCards) {
    const text = await page.evaluate(el => el.textContent, card);
    if (text.includes('ROUTE C') || text.includes('Balanced') || text.includes('Route C')) {
      await card.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 800));

  console.log('Switching layer to Elevation (DEM)...');
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text.includes('Elevation (DEM)')) {
      await btn.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: 'planner_verified_layer_dem.png', fullPage: false });
  console.log('Saved planner_verified_layer_dem.png');

  // 5. Switch Floating Surface Layer to Slope (°)
  console.log('Switching layer to Slope (°)...');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text.includes('Slope (°)')) {
      await btn.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: 'planner_verified_layer_slope.png', fullPage: false });
  console.log('Saved planner_verified_layer_slope.png');

  // 6. Switch back to Surface and activate "Pick Start on 3D Map"
  console.log('Activating 3D Pick Mode...');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text.includes('Surface (Default)')) {
      await btn.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 1000));

  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text.includes('Pick Start on 3D Map')) {
      await btn.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: 'planner_verified_pick_mode.png', fullPage: false });
  console.log('Saved planner_verified_pick_mode.png');

  await browser.close();
}

capture().catch(console.error);
