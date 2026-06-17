const puppeteer = require('puppeteer');

(async () => {
  console.log('Starting browser...');
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  page.on('console', msg => {
    console.log('[CONSOLE]', msg.type(), msg.text());
  });

  page.on('pageerror', err => {
    console.error('[PAGE ERROR]', err.message);
  });

  page.on('requestfailed', request => {
    console.error('[REQUEST FAILED]', request.url(), request.failure()?.errorText);
  });

  page.on('response', response => {
    if (response.status() >= 400) {
      console.error('[HTTP ERROR]', response.status(), response.url());
    }
  });

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

  console.log('Scrolling down...');
  // Scroll slowly to trigger all section intersection observers
  for (let i = 0; i < 16000; i += 500) {
    await page.evaluate((scrollPos) => {
      window.scrollTo(0, scrollPos);
    }, i);
    await new Promise(r => setTimeout(r, 200));
  }

  console.log('Finished scrolling.');
  await browser.close();
})();
