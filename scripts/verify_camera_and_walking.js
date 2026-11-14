import puppeteer from 'puppeteer-core';
import fs from 'fs';

async function verify() {
  console.log('Launching browser for camera & walking verification...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1672, height: 941, deviceScaleFactor: 1 });

  // 1. Mission Mode Verification
  console.log('Navigating to http://localhost:3000/mission ...');
  await page.goto('http://localhost:3000/mission', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  await new Promise((r) => setTimeout(r, 2500));

  // Click "Start Mission"
  console.log('Clicking "Start Mission"...');
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Start Mission')) {
      await b.click();
      break;
    }
  }

  console.log('Waiting 3.5 seconds for astronaut to walk along surface with camera following behind him...');
  await new Promise((r) => setTimeout(r, 3500));
  await page.screenshot({ path: 'mission_walking_third_person.png', fullPage: false });
  console.log('Saved mission_walking_third_person.png');

  // Copy to artifact directory
  fs.copyFileSync('mission_walking_third_person.png', 'C:\\Users\\Shubham\\.gemini\\antigravity\\brain\\cb141289-4847-4cfd-b538-6719ad9f755b\\mission_mode_verified_1672x941.png');

  // Switch to First Person Mode
  console.log('Switching to First Person Mode (Inside Helmet Visor View)...');
  const buttons2 = await page.$$('button');
  for (const b of buttons2) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('First Person')) {
      await b.click();
      break;
    }
  }
  await new Promise((r) => setTimeout(r, 2500));
  await page.screenshot({ path: 'mission_first_person_helmet_visor.png', fullPage: false });
  console.log('Saved mission_first_person_helmet_visor.png');

  // 2. Rover Replay Verification
  console.log('Navigating to http://localhost:3000/rover-replay ...');
  await page.goto('http://localhost:3000/rover-replay', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__terrainMeshes && window.__terrainMeshes.length > 0, { timeout: 45000 });
  await new Promise((r) => setTimeout(r, 2500));

  // Click Play Replay
  console.log('Clicking Play Replay in Rover Replay...');
  const playButtons = await page.$$('button');
  for (const b of playButtons) {
    const title = await page.evaluate(el => el.getAttribute('title'), b);
    if (title && title.includes('Play Replay')) {
      await b.click();
      break;
    }
  }

  console.log('Waiting 3.5 seconds for rover to drive with 3rd-person follow camera tracking behind him...');
  await new Promise((r) => setTimeout(r, 3500));
  await page.screenshot({ path: 'rover_replay_third_person_follow.png', fullPage: false });
  console.log('Saved rover_replay_third_person_follow.png');

  // Copy to artifact directory
  fs.copyFileSync('rover_replay_third_person_follow.png', 'C:\\Users\\Shubham\\.gemini\\antigravity\\brain\\cb141289-4847-4cfd-b538-6719ad9f755b\\rover_replay_verified_1672x941.png');

  await browser.close();
  console.log('All verification captures completed successfully!');
}

verify().catch((err) => {
  console.error('Error during verification:', err);
  process.exit(1);
});

