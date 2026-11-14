import puppeteer from 'puppeteer-core';
import path from 'path';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1672, height: 941, deviceScaleFactor: 1 });

  console.log('Navigating to Home (http://localhost:3000/)...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 3500)); // allow Three.js models to load
  await page.screenshot({ path: 'home_screen_verified_1672x941.png', fullPage: false });
  console.log('Saved home_screen_verified_1672x941.png');

  console.log('Navigating to Explore Mars (http://localhost:3000/explore)...');
  await page.goto('http://localhost:3000/explore', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 3500)); // allow 3D Mars globe to load
  await page.screenshot({ path: 'explore_mars_verified_1672x941.png', fullPage: false });
  console.log('Saved explore_mars_verified_1672x941.png');

  await browser.close();
  console.log('Done!');
}

capture().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
