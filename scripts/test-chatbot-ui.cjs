const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const root = path.resolve(__dirname, '..');
  const server = http.createServer((req, res) => {
    const file = path.join(root, decodeURIComponent(req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0]));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    try { const data = fs.readFileSync(file); res.setHeader('Content-Type', file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'application/javascript' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream'); res.end(data); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'msedge' });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    let calls = 0;
    let failNext = false;
    await page.route('**/*', async route => {
      if (route.request().url().includes('/api/chat')) {
        calls++;
        await new Promise(resolve => setTimeout(resolve, 180));
        if (failNext) { failNext = false; return route.fulfill({ status:503, json:{error:'assistant_unavailable'} }); }
        return route.fulfill({ json: { answer: '### Overview\nA verified answer.\n- ' + 'A detailed but readable project statement. '.repeat(45) } });
      }
      if (!route.request().url().startsWith('http://127.0.0.1')) return route.abort();
      return route.continue();
    });
    fs.mkdirSync(path.join(root, 'output/playwright'), { recursive: true });
    for (const [width, height] of [[1280,800],[768,900],[390,844],[320,568],[390,440]]) {
      await page.setViewportSize({ width, height });
      await page.goto(`http://127.0.0.1:${server.address().port}`);
      await page.locator('.chatbot-toggle').click();
      await page.locator('[data-chat-input]').fill('Tell me about Omar');
      const before = calls;
      await page.locator('[data-chat-form]').evaluate(form => { form.requestSubmit(); form.requestSubmit(); });
      await page.locator('.chat-message.assistant .chat-heading').waitFor();
      assert.equal(calls - before, 1, 'Rapid submission must make one request');
      const issues = await page.evaluate(() => {
        const panel = document.querySelector('[data-chat-panel]').getBoundingClientRect();
        const header = document.querySelector('.chatbot-header').getBoundingClientRect();
        const messages = document.querySelector('[data-chat-messages]');
        const body = messages.getBoundingClientRect();
        const form = document.querySelector('[data-chat-form]').getBoundingClientRect();
        const bubbles = [...messages.querySelectorAll('.chat-bubble')].map(el => el.getBoundingClientRect());
        return { panelVisible: panel.top >= 0 && panel.bottom <= innerHeight && panel.left >= 0 && panel.right <= innerWidth,
          separated: header.bottom <= body.top + 1 && body.bottom <= form.top + 1,
          wrapping: messages.scrollWidth <= messages.clientWidth + 1,
          gaps: bubbles.every((box,i) => i === 0 || box.top >= bubbles[i-1].bottom + 8),
          suggestionsHidden: getComputedStyle(document.querySelector('.chat-suggestions')).display === 'none',
          scrolling: messages.scrollHeight > messages.clientHeight,
          thinScrollbar: getComputedStyle(messages).scrollbarWidth === 'thin' };
      });
      Object.entries(issues).forEach(([name, valid]) => assert.ok(valid, `${width}x${height}: ${name}`));
      await page.screenshot({ path: path.join(root, `output/playwright/chat-${width}-${height}.png`) });
      console.log(`PASS UI ${width}x${height}: layout, wrapping, spacing, scrolling, duplicate-submit guard`);
    }
    await page.locator('[data-chat-input]').fill('Tell me more');
    await page.locator('[data-chat-form]').evaluate(form => form.requestSubmit());
    await page.locator('[data-chat-messages]').evaluate(el => { el.scrollTop = 0; el.dispatchEvent(new Event('scroll')); });
    await page.waitForFunction(() => document.querySelector('[data-chat-messages]').getAttribute('aria-busy') === 'false');
    assert.ok(await page.locator('[data-chat-messages]').evaluate(el => el.scrollTop < 20), 'Reading position retained while answer arrives');
    failNext = true;
    await page.locator('[data-chat-input]').fill('Tell me about projects');
    await page.locator('[data-chat-form]').evaluate(form => form.requestSubmit());
    await page.getByText('The AI assistant is temporarily unavailable. Please try again in a moment.', {exact:true}).waitFor();
    assert.ok(await page.locator('[data-chat-form] button').isEnabled(), 'Send button recovers after failure');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-chat-panel]').getAttribute('aria-hidden'), 'true');
    console.log('PASS reading position, provider-error recovery, and keyboard close');
    assert.deepEqual(errors, []);
    console.log('PASS no browser runtime errors');
  } finally { await browser?.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
