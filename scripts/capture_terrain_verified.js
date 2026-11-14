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

  console.log('Navigating client-side to /terrain ...');
  await page.evaluate(() => {
    window.location.href = '/terrain';
  });
  await new Promise((r) => setTimeout(r, 6000));

  await page.screenshot({ path: 'terrain_current_initial.png', fullPage: false });
  console.log('Saved terrain_current_initial.png');

  await browser.close();
}

capture().catch(console.error);
