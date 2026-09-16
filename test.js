const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:5175/');
  await new Promise(r => setTimeout(r, 1000));
  console.log('--- Landing ---');
  console.log((await page.evaluate(() => document.body.innerText)).substring(0, 200));
  await page.goto('http://localhost:5175/login');
  await new Promise(r => setTimeout(r, 1000));
  console.log('--- Login ---');
  console.log((await page.evaluate(() => document.body.innerText)).substring(0, 200));
  await browser.close();
})();
