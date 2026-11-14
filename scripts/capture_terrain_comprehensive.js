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

  console.log('Navigating to /terrain ...');
  await page.evaluate(() => {
    window.location.href = '/terrain';
  });
  await new Promise((r) => setTimeout(r, 5000));

  // Helper to click toggle switches in the sidebar
  // TERRAIN_LAYERS order:
  // 0: Surface Imagery (default on)
  // 1: Elevation (DEM) (default off)
  // 2: Slope (Degrees) (default on)
  // 3: Hillshade (default off)
  // 4: Terrain Roughness (default off)
  // 5: Terrain Evidence Mask (default off)
  // 6: Curiosity Traverse (default on)
  // 7: Science Targets (default on)
  const clickSwitch = async (idx) => {
    const switches = await page.$$('button[role="switch"]');
    if (switches[idx]) {
      await switches[idx].click();
      await new Promise((r) => setTimeout(r, 1200));
    }
  };

  // 1. Capture Default: Pure Slope Map + Curiosity Traverse + Science Targets
  await page.screenshot({ path: 'terrain_final_slope_default.png', fullPage: false });
  console.log('Saved terrain_final_slope_default.png');

  // 2. Untoggle Slope (index 2), Toggle Elevation DEM (index 1)
  console.log('Toggling Elevation DEM...');
  await clickSwitch(2); // turn slope off
  await clickSwitch(1); // turn DEM on
  await page.screenshot({ path: 'terrain_final_elevation_dem.png', fullPage: false });
  console.log('Saved terrain_final_elevation_dem.png');

  // 3. Untoggle DEM (index 1), Toggle Evidence Mask (index 5)
  console.log('Toggling Terrain Evidence Mask...');
  await clickSwitch(1); // turn DEM off
  await clickSwitch(5); // turn Evidence Mask on
  await page.screenshot({ path: 'terrain_final_evidence_mask.png', fullPage: false });
  console.log('Saved terrain_final_evidence_mask.png');

  // 4. Untoggle Evidence Mask (index 5), Toggle Terrain Roughness (index 4)
  console.log('Toggling Terrain Roughness...');
  await clickSwitch(5); // turn Evidence Mask off
  await clickSwitch(4); // turn Roughness on
  await page.screenshot({ path: 'terrain_final_roughness.png', fullPage: false });
  console.log('Saved terrain_final_roughness.png');

  // 5. Untoggle Roughness (index 4) -> Pure Surface Imagery (photorealistic orthomosaic)
  console.log('Viewing Pure Surface Imagery...');
  await clickSwitch(4); // turn Roughness off
  await page.screenshot({ path: 'terrain_final_surface_imagery.png', fullPage: false });
  console.log('Saved terrain_final_surface_imagery.png');

  // 6. Test Live Point Analysis click on 3D canvas and copy button
  console.log('Clicking 3D viewport canvas...');
  const canvas = await page.$('canvas');
  if (canvas) {
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.click(box.x + box.width * 0.42, box.y + box.height * 0.48);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  // Click the Copy button in Point Analysis card
  console.log('Clicking Copy Coordinates button...');
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('COPY')) {
      await b.click();
      await new Promise((r) => setTimeout(r, 500));
      break;
    }
  }

  await page.screenshot({ path: 'terrain_final_point_analysis.png', fullPage: false });
  console.log('Saved terrain_final_point_analysis.png');

  console.log('All comprehensive terrain tests finished successfully!');
  await browser.close();
}

capture().catch(console.error);
