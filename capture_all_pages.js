import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const OUTPUT_DIRS = [
  'C:\\Users\\vinee\\projects\\mini-projects\\Mini 1\\screenshots',
  'C:\\Users\\vinee\\.gemini\\antigravity-ide\\brain\\80ffe0ec-a0f0-4fd8-ab6b-c8172e2369ab\\screenshots'
];

OUTPUT_DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

async function saveScreenshot(page, filename, fullPage = false) {
  for (const dir of OUTPUT_DIRS) {
    const filePath = path.join(dir, filename);
    await page.screenshot({ path: filePath, fullPage });
  }
  console.log(`[Captured] ${filename}`);
}

async function run() {
  console.log('Launching Chrome via Puppeteer-Core...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    defaultViewport: {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2
    },
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });

  const page = await browser.newPage();

  try {
    // 1. Landing Page
    console.log('1. Capturing Landing Page...');
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 2000)); // wait for animated counter
    await saveScreenshot(page, '01_Landing_Page.png', true);

    // 2. Password Checker - Default
    console.log('2. Capturing Password Checker (Default)...');
    await page.goto(`${BASE_URL}/?landing=false&tab=password`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));
    await saveScreenshot(page, '02_Password_Checker_Default.png');

    // 3. Password Checker - Tested
    console.log('3. Capturing Password Checker (Tested Result)...');
    const pwdInput = await page.$('input[placeholder*="Enter password"]');
    if (pwdInput) {
      await pwdInput.type('Password123!');
      const submitBtn = await page.$('button[type="submit"]');
      if (submitBtn) await submitBtn.click();
      await new Promise(r => setTimeout(r, 1500));
    }
    await saveScreenshot(page, '03_Password_Checker_Tested.png');

    // 4. Identity Scanner - Default
    console.log('4. Capturing Identity Scanner (Default)...');
    await page.goto(`${BASE_URL}/?landing=false&tab=identity`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));
    await saveScreenshot(page, '04_Identity_Scanner_Default.png');

    // 5. Identity Scanner - Searched
    console.log('5. Capturing Identity Scanner (Results)...');
    const idInput = await page.$('input[placeholder*="Enter email address"]');
    if (idInput) {
      await idInput.type('adobe@example.com');
      const searchBtn = await page.$('button[type="submit"]');
      if (searchBtn) await searchBtn.click();
      await new Promise(r => setTimeout(r, 1500));
    }
    await saveScreenshot(page, '05_Identity_Scanner_Results.png');

    // 6. Domain Auditor - Default
    console.log('6. Capturing Domain Auditor (Default)...');
    await page.goto(`${BASE_URL}/?landing=false&tab=domain`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));
    await saveScreenshot(page, '06_Domain_Auditor_Default.png');

    // 7. Domain Auditor - Result
    console.log('7. Capturing Domain Auditor (Results)...');
    const domainInput = await page.$('input[placeholder*="Enter domain"]');
    if (domainInput) {
      await domainInput.type('adobe.com');
      const auditBtn = await page.$('button[type="submit"]');
      if (auditBtn) await auditBtn.click();
      await new Promise(r => setTimeout(r, 1500));
    }
    await saveScreenshot(page, '07_Domain_Auditor_Results.png');

    // 8. Web Scraper Engine
    console.log('8. Capturing Web Scraper Engine...');
    await page.goto(`${BASE_URL}/?landing=false&tab=scraper`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));
    await saveScreenshot(page, '08_Web_Scraper_Engine.png', true);

    // 9. Live Threat Feed
    console.log('9. Capturing Live Threat Feed...');
    await page.goto(`${BASE_URL}/?landing=false&tab=threats`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, '09_Live_Threat_Feed.png', true);

    // 10. Analytics Dashboard
    console.log('10. Capturing Analytics Dashboard...');
    await page.goto(`${BASE_URL}/?landing=false&tab=analytics`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500)); // wait for Chart.js animation
    await saveScreenshot(page, '10_Analytics_Dashboard.png', true);

    // 11. System Profile & Quotas
    console.log('11. Capturing System Profile & Quotas...');
    await page.goto(`${BASE_URL}/?landing=false&tab=profile`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, '11_System_Profile_Quotas.png', true);

    console.log('=== ALL SCREENSHOTS SUCCESSFULLY CAPTURED ===');
  } catch (err) {
    console.error('Error during screenshot capture:', err);
  } finally {
    await browser.close();
  }
}

run();
