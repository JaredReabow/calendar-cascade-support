// Run against a local static server or the deployed GitHub Pages subdirectory.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');

const base = new URL(process.env.SITE_URL || 'http://127.0.0.1:58783/');
const sizes = [320, 360, 375, 390, 430, 640, 768, 801, 830, 920, 960, 1024, 1230, 1280, 1440, 1600];
const store = 'https://apps.apple.com/app/id6768040449';
const windowsStore = 'https://apps.microsoft.com/detail/9p4zj839mb6n';
const linuxStore = 'https://snapcraft.io/calendarcascade';
const reports = [];

// Audit real content, including controls inside the currently open modal.
async function check_accessibility(page) {
  if (!(await page.evaluate(() => !!window.axe))) {
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  }
  const violations = await page.evaluate(async () => {
    const scan = await window.axe.run(document, {runOnly: {type:'tag', values:[
      'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'
    ]}});
    return scan.violations.map(item => [item.id, item.nodes.map(n => n.target)]);
  });
  assert.deepEqual(violations, [], 'Accessibility issues on ' + page.url() + ': ' + JSON.stringify(violations));
}

// A blocked web font must not strand “in” on a line by itself. Compare the
// rendered line count with the intended break, leaving larger text free to wrap.
async function check_headline(page, enlarged = false) {
  const result = await page.locator('#headline').evaluate(h => ({
    text: h.innerText.replace(/\s+/g,' '),
    lines: Math.round(h.clientHeight / parseFloat(getComputedStyle(h).lineHeight)),
    overflow: h.scrollWidth - h.clientWidth
  }));
  assert.equal(result.text, 'Your day, in one scroll.');
  if (!enlarged) assert.equal(result.lines, 2, 'Hero heading at ' + page.viewportSize().width);
  assert.ok(result.overflow <= 1, 'Hero heading overflows at ' + page.viewportSize().width);
}

// Simulate font failure on a fresh page without touching the normal font cache.
async function check_fallback(browser) {
  const page = await browser.newPage({viewport:{width:1230,height:900}});
  try {
    await page.route('**/*.woff2', route => route.abort());
    await page.goto(base.href);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 826, 951, 1230, 1600]) {
      await page.setViewportSize({width,height:900});
      await check_headline(page);
    }
    await page.setViewportSize({width:1230,height:900});
    await page.addStyleTag({content:':root {font-size: 150%}'});
    await check_headline(page,true);
  } finally { await page.close(); }
}

// Both pages must disclose the fields shared by usage and crash reports.
// Quote the switch names that shipped with the affected Mac releases.
async function check_mac_diagnostics(page, file) {
  const section = page.locator('#mac-diagnostics');
  const text = (await section.innerText()).replace(/\s+/g, ' ');
  assert.match(text, /usage and crash reports are both off by default/i);
  assert.match(text, /Both types of report include a random installation ID that links reports from the same installation/);
  assert.match(text, /app version, platform, processor architecture and the state of both sharing switches/);
  assert.match(text, /Crash and error reports[^.]*fingerprint/);
  assert.match(text, /Neither type includes calendar or event contents/);
  assert.match(text, /stops new collection.*1\.0\.8 and 1\.0\.9.*send a queued report.*finish a delivery already in progress.*receipt may .*reappear/);
  assert.match(text, /cannot recall reports already sent/);
  if (file === 'support.html') {
    assert.match(text, /Privacy in the toolbar.*Share anonymous usage data.*Share anonymous crash diagnostics.*Last successful receipt/);
    assert.equal(await section.locator('a').getAttribute('href'), 'privacy.html#mac-diagnostics');
  } else {
    assert.match(text, /launches, active days and actions/);
    assert.match(text, /raw error messages, file paths or URLs/);
    assert.match(text, /updates\.reabow\.co.*network address/);
  }
}

// The same full-resolution PNG must remain available without the dialog script.
async function check_desktop_previews(page, file) {
  const expected = file === 'support.html'
    ? [['windows-setup', 1920, 1080, /Add calendar file.*Local diagnostic summary.*Back and Next/]]
    : [['windows-timeline', 1920, 1080, /Design Studio.*Family.*Rowing Club/],
       ['linux-timeline', 1440, 940, /Studio.*Personal.*Community/]];
  const previews = page.locator('.desktop-preview[data-photo]');
  assert.equal(await previews.count(), expected.length);
  for (const [index, [name, width, height, description]] of expected.entries()) {
    const preview = previews.nth(index);
    const path = 'assets/screens/' + name + '.png';
    assert.equal(await preview.getAttribute('href'), path);
    assert.match(await preview.innerText(), /Enlarge/);
    const image = preview.locator('img');
    assert.equal(await image.getAttribute('src'), path);
    assert.match(await image.getAttribute('alt'), description);
    // WebKit waits for a lazy image to approach the viewport before fetching it.
    await preview.scrollIntoViewIfNeeded();
    assert.deepEqual(await image.evaluate(async img => {
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }), [width, height]);
  }
}

// Verify navigation and layouts, including the App Store support and privacy URLs.
async function check_page(page, file, audit) {
  const response = await page.goto(new URL(file, base).href);
  assert.equal(response.status(), 200, file);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('h1').count(), 1);
  if (file === 'support.html' || file === 'privacy.html') await check_mac_diagnostics(page, file);
  assert.equal(await page.locator('a.get:visible').getAttribute('href'), store);
  if (file === '' || file === 'support.html') {
    const hrefs = await page.locator('a[href]').evaluateAll(links => links.map(a => a.getAttribute('href')));
    for (const expected of [windowsStore,linuxStore]) {
      assert.ok(hrefs.includes(expected), file + ' must link to ' + expected);
    }
    await check_desktop_previews(page, file);
  }
  for (const width of sizes) {
    await page.setViewportSize({width, height:width < 800 ? 830 : 900});
    // WebKit can retain the previous fieldset legend width until its first paint.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    if (file === '') await check_headline(page);
    const problems = await page.evaluate(() => {
      const errors = [];
      const width = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > width + 1) errors.push('horizontal overflow');
      for (const node of document.querySelectorAll('a,button,h1,h2,h3,summary')) {
        const rect = node.getBoundingClientRect();
        if (rect.right > width + 1 || rect.left < -1) errors.push(node.textContent.trim());
      }
      const jump = document.querySelector('.desktop-jump')?.getBoundingClientRect();
      if (jump && (jump.bottom + scrollY > innerHeight || jump.height < 44 || jump.height > 55)) {
        errors.push('Desktop shortcut must fit on one line in the first screen');
      }
      const platforms = [...document.querySelectorAll('.platform')].map(node => node.getBoundingClientRect());
      const overlaps = (a,b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const previews = [...document.querySelectorAll('.desktop-preview img')].map(img => img.getBoundingClientRect());
      if (previews.some(p => platforms.some(card => overlaps(card, p)))) errors.push('preview overlaps store links');
      if (previews.length === 2) {
        const [win, linux] = previews;
        if (overlaps(win, linux)) errors.push('timeline previews overlap');
        if (width <= 640 ? linux.top < win.bottom : Math.abs(win.bottom - linux.bottom) > 1) {
          errors.push('timeline previews should stack on phones and align on wider screens');
        }
      }
      if (platforms.some((a,i) => platforms.some((b,j) => j > i && overlaps(a,b)))) errors.push('.platform overlap');
      for (const selector of ['.actions', '.choices']) {
        if (document.querySelector(selector)?.offsetHeight > 65) errors.push(selector + ' wrap');
      }
      return errors;
    });
    assert.deepEqual(problems, [], file + ' at ' + width + 'px: ' + problems.join(', '));
  }
  const broken = await page.evaluate(async () => {
    const missing = [];
    for (const img of document.querySelectorAll('img[src]')) {
      try { await img.decode(); } catch { missing.push(img.src); }
    }
    for (const a of document.links) {
      if (a.getAttribute('href').startsWith('#') && !document.getElementById(a.hash.slice(1))) missing.push(a.href);
      if (a.hostname === 'apps.apple.com' && a.pathname !== '/app/id6768040449') missing.push(a.href);
      if (a.hostname === 'apps.microsoft.com' && a.pathname !== '/detail/9p4zj839mb6n') missing.push(a.href);
      if (a.hostname === 'snapcraft.io' && a.pathname !== '/calendarcascade') missing.push(a.href);
    }
    return missing;
  });
  assert.deepEqual(broken, []);
  if (audit) await check_accessibility(page);
}

// Check the active header link and the first reference heading together. Never
// follow a purchase link as part of these offline checks.
async function check_platform(page, id) {
  const storeLink = page.locator('header a.get:visible');
  assert.equal(await storeLink.count(), 1);
  assert.equal(await storeLink.getAttribute('href'), {mac:store, windows:windowsStore, linux:linuxStore}[id]);
  assert.equal((await storeLink.innerText()).trim().toLowerCase(), 'get for ' + id);
  assert.equal(await page.locator('main h2:visible').first().getAttribute('id'),
    id === 'mac' ? 'mac-setup' : 'windows-linux');
  assert.ok(await storeLink.evaluate(link => {
    const box = link.getBoundingClientRect();
    const brand = document.querySelector('.top .brand').getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(link.firstChild);
    return range.getClientRects().length === 1 && brand.right < box.left &&
      box.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth + 1;
  }), 'Store link must fit for ' + id + ' at ' + page.viewportSize().width);
}

// Exercise the native platform picker and fragment navigation, including when
// the browser has scripting disabled. macOS WebKit uses Option-Tab for links.
async function check_support(page, engine, audit) {
  const guide = page.locator('#guide');
  const choices = guide.getByRole('radio');
  assert.equal(await choices.count(), 3);
  assert.ok(await page.locator('#mac').isChecked());
  await check_platform(page, 'mac');
  // Keep the new shortcut and automatic checks scoped to the Mac preview.
  const tour = page.locator('.mac-reference #mac-setup + p + ol + p');
  assert.match(await tour.innerText(), /timeline to the front.*Help in the toolbar/);
  assert.match(await page.locator('.mac-reference #mac-setup + p + ol + p + p').innerText(),
    /^Mac 1\.0\.14 preview.*Command-\?.*If macOS Help search opens.*Down Arrow.*highlight CalendarCascade Help.*Return/);
  const access = '.mac-reference #access + ol';
  assert.match(await page.locator(access + ' + p').innerText(),
    /^Mac 1\.0\.9 and 1\.0\.13.*Full Access.*Return to CalendarCascade.*Refresh.*quit and reopen/);
  assert.match(await page.locator(access + ' + p + p').innerText(),
    /^Mac 1\.0\.14 preview.*If macOS offers Quit & Reopen or Later, choose Later.*Full Access.*Return to CalendarCascade.*Calendar and Reminders.*Refresh/);
  assert.match(await page.locator(access + ' + p + p + p').innerText(),
    /^Optional reset.*still denied.*Reset Calendar Permission….*Reset Permission.*does not grant access.*Refresh/);
  assert.equal(await guide.getByRole('link').count(), 8);
  await page.locator('#mac').focus();
  for (const id of ['windows','linux']) {
    await page.keyboard.press('ArrowRight');
    assert.ok(await page.locator('#' + id).isChecked());
    const initial = page.viewportSize();
    for (const width of sizes) {
      await page.setViewportSize({width, height:initial.height});
      await check_platform(page, id);
    }
    await page.setViewportSize(initial);
    assert.equal(await guide.getByRole('link').count(), 6);
    const account = await guide.locator('[href="#accounts"]').innerText();
    assert.equal(account.toLowerCase(), 'find my ' + id + ' accounts');
    assert.equal(await guide.locator('[href="#widgets"]').isVisible(), false);
    if (audit && id === 'windows') await check_accessibility(page);
  }
  const tab = engine === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(tab);
  assert.ok(await guide.locator('[href="#windows-linux"]').evaluate(a => a === document.activeElement));
  await page.keyboard.press('Enter');
  await page.waitForURL('**/support.html#windows-linux');
  assert.ok(await page.locator('#windows-linux').evaluate(h => h === document.activeElement &&
    h.getBoundingClientRect().top >= document.querySelector('.top').getBoundingClientRect().bottom));
  await page.locator('#windows-linux ~ p a[href="#guide"]').first().click();
  await page.waitForURL('**/support.html#guide');
  assert.ok(await page.locator('#linux').isChecked(), 'Topic navigation should preserve platform');
  await page.goto(new URL('support.html#widgets',base).href);
  assert.ok(await page.locator('#widgets').isVisible(), 'Bookmarked Mac answers stay readable');
  await page.goto(new URL('support.html#guide',base).href);
  for (const [platform,topics] of [
    ['linux',['local-report']],
    ['windows',['windows-linux','file-missing','file-refresh','accounts','local-report']],
    ['mac',['mac-setup','access','mac-missing','display','reminders','widgets','local-report','contact']]
  ]) {
    await guide.locator('label[for="'+platform+'"]').click();
    await check_platform(page, platform);
    for (const id of topics) {
      await guide.locator('[href="#'+id+'"]').click();
      await page.waitForURL('**/support.html#'+id);
      const heading = page.locator('h2#'+id);
      assert.ok(await heading.evaluate(h => h.getBoundingClientRect().top >=
        document.querySelector('.top').getBoundingClientRect().bottom &&
        h.getBoundingClientRect().bottom <= window.innerHeight), 'Visible answer for ' + id);
    }
  }
  assert.match(await page.locator('#file-refresh + p').innerText(), /Refresh.*private copy.*new import/);
  // The Windows scaling fix is separate from the availability of local reports.
  assert.match(await page.locator('#windows-linux + p + ol + p').innerText(),
    /Windows setup tip.*F1.*Setup and local checks.*taskbar.*Back.*Next.*200% scaling.*Updates & downloads.*Microsoft Store.*1\.0\.14.*left and right arrow keys/);
  // Both routes must stay discoverable on older versions without a report.
  const intro = page.locator('#local-report + p');
  assert.match(await intro.innerText(), /optional report.*Windows and Linux.*from version 1\.0\.13 onwards.*no report/);
  assert.deepEqual(await intro.locator('a').evaluateAll(links => links.map(a => a.hash)),
    ['#mac-missing', '#file-missing']);
  const examples = page.locator('#local-report + p + ul > li');
  assert.match(await examples.first().innerText(), /Mac.*If you see Setup.*Report.*Items are hidden by filters.*Hide All-Day Events/);
  assert.match(await examples.last().innerText(), /Windows and Linux.*Setup and local checks.*Local diagnostic summary.*No readable copies.*Refresh.*\.ics export before.*remove/);
  assert.match(await page.locator('#local-report + p + ul + p').innerText(),
    /Review.*Copy Report.*Copy summary.*clipboard.*Nothing is sent.*only the relevant lines.*event details.*calendar files.*passwords/);
  assert.equal(await page.locator('input[type="file"], form').count(), 0);
}

// Check the keyboard path to both stores without opening either external site.
async function check_downloads(page, engine) {
  const jump = page.locator('.hero').getByRole('link', {name:'Windows and Linux downloads'});
  await jump.press('Enter');
  await page.waitForURL('**/#downloads');
  const group = page.getByRole('group', {name:'Windows and Linux downloads'});
  assert.ok(await group.evaluate(el => el === document.activeElement &&
    el.getBoundingClientRect().top >= document.querySelector('.top').getBoundingClientRect().bottom));
  const cards = group.getByRole('article');
  assert.match(await cards.first().innerText(), /x64 and ARM64.*Setup and local checks.*\.ics.*local summary.*read/is);
  const linux = await cards.last().innerText();
  assert.match(linux, /Linux · x86-64 \(AMD64\) and ARM64 Snap/i);
  assert.match(linux, /Setup and local checks.*\.ics file.*Local diagnostic summary.*saved calendars.*read.*events.*timeline/s);
  const tab = engine === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  for (const url of [windowsStore, linuxStore]) {
    await page.keyboard.press(tab);
    assert.equal(await page.evaluate(() => document.activeElement.href), url);
  }
}

// Exercise the shared zoom controls and focus return on both pages.
async function check_pictures(page, audit) {
  await page.setViewportSize({width:390,height:844});
  for (const link of await page.locator('[data-photo]').all()) {
    await link.scrollIntoViewIfNeeded();
    await link.focus();
    await link.press('Enter');
    const photo = page.locator('#photo[open]');
    await photo.locator('img').evaluate(el => el.decode());
    assert.equal(await photo.locator('img').evaluate(el=>el.src), await link.evaluate(el=>el.href));
    await photo.locator('#zoom').click();
    assert.ok(await photo.locator('.picture-scroll').evaluate(el => el.scrollWidth > el.clientWidth));
    if (await link.evaluate(el => el.matches('.desktop-preview'))) {
      assert.ok(await photo.locator('img').evaluate(img => img.width >= img.naturalWidth),
        'Desktop text must reach native size on phones');
      if (await link.evaluate(el => el.closest('.article') !== null)) {
        assert.ok(await photo.locator('.picture-scroll').evaluate(el => {
          const panelLeft = el.scrollWidth * 375 / 1920 - el.scrollLeft;
          return panelLeft >= 0 && panelLeft < el.clientWidth / 4;
        }), 'Zoom should start at the setup instructions');
      }
    }
    await photo.locator('#zoom').click();
    if (audit && await link.evaluate(el=>!!el.closest('.product, .article'))) await check_accessibility(page);
    await page.keyboard.press('Escape');
    await photo.waitFor({state:'hidden'});
    assert.ok(await link.evaluate(el => el === document.activeElement), 'Return focus to image link');
  }
}

async function check_tour(page, audit) {
  for (const [scene,file] of [['plans','plain'],['time','counts'],['gap','free']]) {
    const control = page.locator('[data-scene="'+scene+'"]');
    await control.click();
    assert.equal(await control.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[data-scene][aria-pressed="true"]').count(), 1);
    const img = page.locator('#sample-image');
    await img.evaluate(el => el.decode());
    assert.ok((await img.getAttribute('src')).endsWith('/'+file+'.webp'));
    assert.ok((await page.locator('#sample a').getAttribute('href')).endsWith('/'+file+'.webp'));
  }
  await check_pictures(page, audit);
  await page.locator('.faq details:last-child summary').click();
  assert.equal(await page.locator('.faq details:last-child').evaluate(el=>el.open), true);
  await page.locator('[data-watch]').click();
  await page.waitForFunction(() => document.querySelector('video').currentTime > .2);
  const film = page.locator('video');
  assert.equal(await film.evaluate(v => v.duration), 22);
  assert.ok(await film.evaluate(v => v.videoWidth === 1280 && v.videoHeight === 720 && !v.error));
  if (audit) await check_accessibility(page);
  await page.locator('#movie summary').click();
  assert.ok(await page.locator('#tour-text').isVisible());
  await page.locator('#movie [data-close]').click();
  await page.waitForFunction(() => document.querySelector('video').paused);
  await page.locator('[data-watch]').click();
  await page.waitForFunction(() => document.querySelector('video').ended, null, {timeout:42000});
  await page.keyboard.press('Escape');
  await page.locator('.widgets .text-link').click();
  await page.waitForURL('**/support.html#widgets');
  await page.locator('h2#widgets').waitFor();
  await page.locator('.foot a[href="privacy.html"]').click();
  await page.waitForURL('**/privacy.html');
}

async function check_browser(engine) {
  const browser = await engine.launch({headless:true});
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    page.setDefaultTimeout(10000);
    const errors = [], requests = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()+' '+r.status()); });
    page.on('request', r=>requests.push(r.url()));
    const audit = engine === chromium;
    await check_page(page,'support.html',audit);
    await check_support(page,engine,audit);
    await check_pictures(page,audit);
    for (const file of ['privacy.html', '']) await check_page(page,file,audit);
    assert.ok(!requests.some(u => u.endsWith('.mp4')), 'The movie should load on demand');
    await check_downloads(page,engine);
    await check_tour(page,audit);
    assert.deepEqual(errors, []);
    const plain = await browser.newPage({javaScriptEnabled:false, viewport:{width:375,height:800}});
    await plain.goto(new URL('support.html',base).href);
    await check_support(plain,engine,false);
    await check_desktop_previews(plain,'support.html');
    await plain.goto(base.href);
    await check_desktop_previews(plain,'');
    assert.equal(await plain.locator('a[data-scene]').count(), 3);
    assert.equal(await plain.locator('[data-watch]').getAttribute('href'),'assets/screens/tour.mp4');
    assert.equal(await plain.locator('a.badge').first().getAttribute('href'),store);
    assert.equal(await plain.locator('#desktop a[href="'+windowsStore+'"]').count(), 1);
    assert.equal(await plain.locator('#desktop a[href="'+linuxStore+'"]').count(), 1);
    await check_downloads(plain,engine);
    await check_fallback(browser);
    reports.push(engine.name()+' passed hero typography with loaded and blocked fonts, the desktop download shortcut, Windows setup and desktop previews, Mac diagnostics disclosures, support shortcuts, local report guidance and keyboard navigation with and without scripts, layouts, Mac and desktop store links, stills, dialog focus, native-size zoom, 22s playback and static fallback'+(audit?', plus axe checks':''));
  } finally { await browser.close(); }
}

Promise.allSettled([check_browser(chromium),check_browser(webkit)]).then(results=>{
  for (const report of reports) console.log(report);
  for (const result of results) if(result.status==='rejected') {
    console.error(result.reason);
    process.exitCode=1;
  }
});
