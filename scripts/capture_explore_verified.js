import puppeteer from 'puppeteer-core';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1672, height: 941, deviceScaleFactor: 1 });
  
  console.log('Navigating to http://localhost:3000/explore?dest=gale-crater ...');
  await page.goto('http://localhost:3000/explore?dest=gale-crater', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 4500));
  
  // 1. Capture Global View Centered on Gale Crater with Surface Imagery
  await page.screenshot({ path: 'explore_global_gale_surface.png', fullPage: false });
  console.log('Saved explore_global_gale_surface.png');

  // Helper to click toggle switch for a layer
  const toggleLayer = async (index) => {
    const switches = await page.$$('button[role="switch"]');
    if (switches[index]) {
      await switches[index].click();
      await new Promise((r) => setTimeout(r, 1500));
    }
  };

  // 2. Toggle Elevation DEM (switch index 1)
  console.log('Toggling Elevation DEM...');
  await toggleLayer(1);
  await page.screenshot({ path: 'explore_global_elevation.png', fullPage: false });
  console.log('Saved explore_global_elevation.png');

  // Untoggle DEM (switch index 1) and toggle Slope (switch index 2)
  await toggleLayer(1);
  await toggleLayer(2);
  await page.screenshot({ path: 'explore_global_slope.png', fullPage: false });
  console.log('Saved explore_global_slope.png');

  // Untoggle Slope and toggle Hillshade (switch index 3)
  await toggleLayer(2);
  await toggleLayer(3);
  await page.screenshot({ path: 'explore_global_hillshade.png', fullPage: false });
  console.log('Saved explore_global_hillshade.png');

  // Untoggle Hillshade and toggle Evidence Mask (switch index 5)
  await toggleLayer(3);
  await toggleLayer(5);
  await page.screenshot({ path: 'explore_global_evidence.png', fullPage: false });
  console.log('Saved explore_global_evidence.png');

  await browser.close();
  console.log('All layer screenshots captured successfully!');
}

capture().catch((err) => {
  console.error(err);
  process.exit(1);
});
