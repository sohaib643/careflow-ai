const puppeteer = require('puppeteer');
(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.goto('http://localhost:5175/');
    await new Promise(r => setTimeout(r, 2000));
    const landingText = await page.evaluate(() => document.body.innerText);
    console.log('--- Landing ---');
    console.log(landingText.substring(0, 100));
    await page.goto('http://localhost:5175/login');
    await new Promise(r => setTimeout(r, 2000));
    const loginText = await page.evaluate(() => document.body.innerText);
    console.log('--- Login ---');
    console.log(loginText.substring(0, 100));
    await browser.close();
  } catch (err) { console.error(err); }
})();
