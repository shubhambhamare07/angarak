import puppeteer from 'puppeteer-core';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1672, height: 941, deviceScaleFactor: 1 });

  // 1. Curiosity Rover Replay
  console.log('Navigating to Curiosity Rover Replay (http://localhost:3000/rover-replay)...');
  await page.goto('http://localhost:3000/rover-replay', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 6000)); // allow 3D terrain & rover to load
  await page.screenshot({ path: 'rover_replay_verified_1672x941.png', fullPage: false });
  console.log('Saved rover_replay_verified_1672x941.png');

  // 2. Astronaut Mission Mode
  console.log('Navigating to Astronaut Mission Mode (http://localhost:3000/mission)...');
  await page.goto('http://localhost:3000/mission', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 6000)); // allow 3D terrain & astronaut to load
  await page.screenshot({ path: 'mission_mode_verified_1672x941.png', fullPage: false });
  console.log('Saved mission_mode_verified_1672x941.png');

  // 3. NASA Data & Sources
  console.log('Navigating to NASA Data & Sources (http://localhost:3000/data)...');
  await page.goto('http://localhost:3000/data', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 4000));
  await page.screenshot({ path: 'data_sources_verified_1672x941.png', fullPage: false });
  console.log('Saved data_sources_verified_1672x941.png');

  await browser.close();
  console.log('All remaining screenshots captured successfully!');
}

capture().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
