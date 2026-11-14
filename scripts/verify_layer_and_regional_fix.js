import puppeteer from 'puppeteer-core';
import path from 'path';

async function verify() {
  console.log('Launching Chrome for layer and regional verification...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1672, height: 941, deviceScaleFactor: 1 });

  // 1. Mission Mode: Test Layer Switching
  console.log('--- 1. Testing Mission Mode (/mission) Layer Switching ---');
  await page.goto('http://localhost:3000/mission', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Save baseline surface imagery
  await page.screenshot({ path: 'mission_layer_test_surface.png' });
  console.log('Captured mission_layer_test_surface.png');

  // Find buttons
  const getButtons = async () => page.$$('button');

  // Click Elevation DEM
  let buttons = await getButtons();
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.trim() === 'Elevation DEM') {
      await b.click();
      console.log('Clicked Elevation DEM button');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: 'mission_layer_test_dem.png' });
  console.log('Captured mission_layer_test_dem.png');

  // Click Slope Map
  buttons = await getButtons();
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.trim() === 'Slope Map') {
      await b.click();
      console.log('Clicked Slope Map button');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: 'mission_layer_test_slope.png' });
  console.log('Captured mission_layer_test_slope.png');

  // Click Evidence Mask
  buttons = await getButtons();
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.trim() === 'Evidence Mask') {
      await b.click();
      console.log('Clicked Evidence Mask button');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: 'mission_layer_test_evidence.png' });
  console.log('Captured mission_layer_test_evidence.png');

  // 2. Explore Mars: Test Regional View and 4 Rectangular Cards
  console.log('--- 2. Testing Explore Mars (/explore) Regional View & 4 Rectangular Cards ---');
  await page.goto('http://localhost:3000/explore', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Switch to Regional View
  buttons = await getButtons();
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Regional View')) {
      await b.click();
      console.log('Clicked Regional View button');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: 'explore_regional_gale_crater.png' });
  console.log('Captured explore_regional_gale_crater.png');

  // Click Jezero Crater in bottom dock
  buttons = await getButtons();
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Jezero Crater')) {
      await b.click();
      console.log('Clicked Jezero Crater card');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: 'explore_regional_jezero_crater.png' });
  console.log('Captured explore_regional_jezero_crater.png');

  // Click Olympus Mons in bottom dock
  buttons = await getButtons();
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Olympus Mons')) {
      await b.click();
      console.log('Clicked Olympus Mons card');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: 'explore_regional_olympus_mons.png' });
  console.log('Captured explore_regional_olympus_mons.png');

  // Click Valles Marineris in bottom dock
  buttons = await getButtons();
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Valles Marineris')) {
      await b.click();
      console.log('Clicked Valles Marineris card');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: 'explore_regional_valles_marineris.png' });
  console.log('Captured explore_regional_valles_marineris.png');

  await browser.close();
  console.log('Verification completed successfully!');
}

verify().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});

