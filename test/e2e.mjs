/**
 * 画面の通しテスト（Playwright / Chromium）。手元で `npm run test:e2e` を実行する。
 * CIには入れていない（利用分数を抑えるため）。公開前に手元で流す。
 * 本番と同じ階層（siteUrl のパス）で配信し、外部への通信はすべて止める。
 * 相場データは別サイトから読むため、見本（test/fixtures/market_index.json）を返す。
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKET_INDEX_URL, MARKET_PAGE_URL, MARKET_HOLDINGS_KEY, findMarketItem } from '../js/market-data.js';
import { fleaReferenceFor } from '../js/box-catalog.js';
import { AMAZON_TRACKING_ID, SITE_CONFIG } from '../js/monetization.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = fileURLToPath(new URL('../', import.meta.url));
const PREFIX = new URL(`${SITE_CONFIG.siteUrl}/`).pathname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  let path = decodeURIComponent(pathname);
  try {
    if (!path.startsWith(PREFIX) || path.includes('..')) throw new Error('not found');
    path = path.slice(PREFIX.length);
    if (path === '' || path.endsWith('/')) path += 'index.html';
    const body = await readFile(SITE + path);
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(await readFile(`${SITE}404.html`));
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}${PREFIX}`;
const browser = await chromium.launch();

const market = JSON.parse(await readFile(`${SITE}test/fixtures/market_index.json`, 'utf8'));
const boxOf = (name) => findMarketItem(market.items, name);
const PC = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };
const toNumber = (text) => Number(String(text).replace(/[^\d.-]/g, ''));

/** 新しいブラウザ環境でページを開き、画面のエラーが0件であることまで確かめる */
async function withPage(path, options, fn) {
  const { viewport = PHONE, storage = {}, blockMarket = false, marketData = market } = options;
  const isMobile = viewport.width < 900;
  const context = await browser.newContext({ viewport, isMobile, hasTouch: isMobile, locale: 'ja-JP', acceptDownloads: true });
  try {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await context.route((url) => url.hostname !== '127.0.0.1', (route) =>
      route.request().resourceType() === 'stylesheet' ? route.fulfill({ contentType: 'text/css', body: '' }) : route.abort()
    );
    const cors = { 'Access-Control-Allow-Origin': '*' };
    await context.route(MARKET_INDEX_URL, (route) =>
      blockMarket ? route.fulfill({ status: 500, headers: cors, body: '' }) : route.fulfill({ json: marketData, headers: cors })
    );
    // 広告の計測画像は、外に送らず1x1画像を返す
    await context.route(/\/0\.gif\?a8mat=/, (route) =>
      route.fulfill({ contentType: 'image/gif', body: Buffer.from('R0lGODlhAQABAAAAACw=', 'base64') })
    );
    // AdSenseのスクリプトは、外から読み込まず空の中身を返す
    await context.route(/\/pagead\/js\/adsbygoogle\.js\?client=/, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: '', headers: cors })
    );
    await context.addInitScript((entries) => {
      if (window.sessionStorage.getItem('seeded')) return;
      window.sessionStorage.setItem('seeded', '1');
      for (const [key, value] of Object.entries(entries)) window.localStorage.setItem(key, JSON.stringify(value));
    }, storage);
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !(blockMarket && /status of 500/.test(msg.text()))) errors.push(msg.text());
    });
    page.on('dialog', (dialog) => dialog.accept());
    const response = await page.goto(base + path, { waitUntil: 'load' });
    await fn(page, response, context);
    if (response.status() === 200) assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const cases = [];
const check = (name, fn) => cases.push({ name, fn });

const PAGES = ['', 'sell-compare.html', 'psa.html', 'oripa.html', 'portfolio.html', 'about.html', 'privacy.html'];
for (const path of PAGES) {
  for (const width of [320, 360, 390, 768, 1280]) {
    check(`${path || 'トップ'} 幅${width}: 横にはみ出さず、タブが5つ並ぶ`, () =>
      withPage(path, { viewport: { width, height: 800 } }, async (page, response) => {
        assert.equal(response.status(), 200);
        await page.waitForTimeout(250);
        const layout = await page.evaluate(() => ({
          page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          tables: [...document.querySelectorAll('.table-wrap')].filter((t) => t.scrollWidth > t.clientWidth + 1).length,
          tabs: document.querySelectorAll('.tool-tab-link').length,
          active: document.querySelectorAll('.tool-tab-link[aria-current="page"]').length,
          smallInputs: [...document.querySelectorAll('input, select')].filter(
            (el) => el.offsetParent && !['checkbox', 'range', 'file'].includes(el.type) && parseFloat(getComputedStyle(el).fontSize) < 16
          ).map((el) => el.id || el.className),
        }));
        assert.equal(layout.page, 0, `横に${layout.page}pxはみ出している`);
        assert.equal(layout.tables, 0, '表が横スクロールになっている');
        assert.equal(layout.tabs, 5);
        assert.equal(layout.active, ['about.html', 'privacy.html'].includes(path) ? 0 : 1);
        if (width < 900) assert.deepEqual(layout.smallInputs, [], '16px未満の入力欄がある');
      })
    );
  }
}

for (const path of ['', 'psa.html', 'oripa.html', 'portfolio.html']) {
  check(`${path || 'トップ'}: JavaScriptが遅れて届いても、読み込み中に画面がずれない`, async () => {
    const context = await browser.newContext({ viewport: PHONE, isMobile: true, locale: 'ja-JP' });
    try {
      await context.route((url) => url.hostname !== '127.0.0.1', (route) => route.abort());
      await context.route(/\/js\/.*\.js$/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 200));
        await route.continue();
      });
      await context.addInitScript(() => {
        window.shift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) window.shift += entry.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });
      const page = await context.newPage();
      await page.goto(base + path, { waitUntil: 'load' });
      await page.waitForTimeout(600);
      const shift = await page.evaluate(() => window.shift);
      assert.ok(shift < 0.05, `ずれの量 ${shift.toFixed(3)}`);
    } finally {
      await context.close();
    }
  });
}

check('存在しないURLは404ページになり、そこからトップへ戻れる', () =>
  withPage('no/such/page.html', {}, async (page, response) => {
    assert.equal(response.status(), 404);
    await page.getByRole('link', { name: 'トップページへ' }).click();
    await page.waitForURL(base);
  }));

check('本文へのスキップリンクがキーボードで使える', () =>
  withPage('psa.html', { viewport: PC }, async (page) => {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'skip-link');
    await page.keyboard.press('Enter');
    await page.waitForURL(/#main$/);
  }));

check('売却比較: 初めは例と分かり、金額を入れると結論が変わる', () =>
  withPage('', {}, async (page) => {
    assert.ok(await page.locator('#verdictBadge').isVisible());
    assert.match(await page.locator('#verdictHeadline').textContent(), /買取店の方が 340円/);
    await page.locator('#fleaPrice').fill('14000');
    assert.match(await page.locator('#verdictHeadline').textContent(), /1,460円/);
    assert.ok(await page.locator('#verdictBadge').isHidden());
    assert.match(await page.locator('#priceDropLimit').textContent(), /1,623円/);
    await page.reload();
    assert.equal(await page.locator('#fleaPrice').inputValue(), '14000');
  }));

check('売却比較: 空欄・0・超高額でも、案内か数字が正しく出る', () =>
  withPage('sell-compare.html', {}, async (page) => {
    await page.locator('#fleaPrice').fill('');
    assert.doesNotMatch(await page.locator('#verdictBox').textContent(), /NaN|undefined|Infinity/);
    await page.locator('#buybackPrice').fill('');
    await page.locator('#fleaPrice').fill('0');
    assert.doesNotMatch(await page.locator('main').textContent(), /NaN|undefined|Infinity/);
    await page.locator('#fleaPrice').fill('99999999999999');
    await page.locator('#buybackPrice').fill('99999999999999');
    assert.doesNotMatch(await page.locator('main').textContent(), /NaN|undefined|Infinity|e\+/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
  }));

check('売却比較: BOX名を選ぶと、買取相場とフリマの参考価格が入る', () =>
  withPage('', {}, async (page) => {
    const target = boxOf('テラスタルフェスex');
    await page.locator('#boxSearch').fill('テラスタルフェス');
    await page.locator('#boxSearchList li').first().waitFor();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.equal(toNumber(await page.locator('#buybackPrice').inputValue()), target.high_yen);
    assert.equal(toNumber(await page.locator('#fleaPrice').inputValue()), fleaReferenceFor(target));
    assert.ok(await page.locator('#marketContext').isVisible());
    assert.ok(await page.locator('#fleaPriceRefTag').isVisible());
    assert.equal(await page.locator('#verdictBadge').textContent(), 'フリマは参考価格');
    assert.ok((await page.locator('.market-context-link').getAttribute('href')).startsWith(MARKET_PAGE_URL));
    await page.locator('[data-item-preset="psa"]').click();
    assert.ok(await page.locator('#boxSearchField').isHidden());
    assert.ok(await page.locator('#marketContext').isHidden());
    assert.ok(await page.locator('#fleaPriceRefTag').isHidden());
  }));

check('売却比較: 参考価格のあいだは勝敗を断定せず、売値を入れると判定する', () =>
  withPage('', {}, async (page) => {
    const target = boxOf('テラスタルフェスex');
    await page.locator('#boxSearch').fill('テラスタルフェス');
    await page.locator('#boxSearchList [data-index]').first().click();
    assert.match(await page.locator('#verdictHeadline').textContent(), /より高く売れるならフリマ/);
    assert.match(await page.locator('#verdictSub').textContent(), /参考価格/);
    assert.doesNotMatch(await page.locator('#stickyVerdictTitle').textContent(), /お得/);
    assert.doesNotMatch(await page.locator('#sellRecBox').textContent(), /この条件では/);
    // 売値を決める前なので、買取サービスに加えて、そのBOXの出品価格も確かめられる
    assert.equal(await page.locator('#sellRecBox .rec-item').count(), 1);
    const priceLink = new URL(await page.locator('#sellRecBox .kit-item').first().getAttribute('href'));
    assert.equal(priceLink.searchParams.get('k'), 'ポケモンカードゲーム テラスタルフェスex BOX');
    assert.match(await page.locator('#sellRecBox .kit-item').first().innerText(), /テラスタルフェスex[\s\S]*出品価格/);
    // 共有する文とリンクに、仮の金額を実際の売値のように載せない
    await page.locator('#sellCopyBtn').click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.doesNotMatch(copied, /お得|flea=/);
    assert.match(copied, new RegExp(`buyback=${target.high_yen}`));
    await page.locator('#fleaPrice').fill(String(target.high_yen * 2));
    assert.match(await page.locator('#verdictHeadline').textContent(), /メルカリの方が .*お得/);
    assert.ok(await page.locator('#verdictBadge').isHidden());
  }));

check('売却比較: BOXの一覧は新しい順に全件出て、相場の更新日が見える', () =>
  withPage('sell-compare.html', {}, async (page) => {
    await page.locator('#boxSearch').click();
    await page.locator('#boxSearchList [data-index]').first().waitFor();
    assert.equal(await page.locator('#boxSearchList [data-index]').count(), market.items.length);
    assert.match(await page.locator('#boxSearchList [data-index]').first().textContent(), /2026\/11\s*ハドウシーカー/);
    const [, month, day] = market.as_of_date.split('-').map(Number);
    assert.match(await page.locator('.verified-pill').innerText(), new RegExp(`BOX相場 ${month}/${day}`));
    assert.match(await page.locator('.footer-bottom').innerText(), new RegExp(market.as_of_date));
  }));

check('売却比較: 再訪すると自動入力の額だけ新しい相場になり、手入力した額は残る', async () => {
  const target = boxOf('メガブレイブ');
  const next = { ...market, items: market.items.map((i) => (i.id === target.id ? { ...i, high_yen: target.high_yen + 1000 } : i)) };
  const saved = { itemPreset: 'box', itemName: target.name, boxId: target.id, platformId: 'mercari', shippingPreset: 'takkyubin_compact', shippingCost: 520, packingCost: 120 };
  const open = (autoPrices, options, fn) =>
    withPage('', { storage: { tcg_profit_lab_sell_v2: { ...saved, fleaPrice: 9100, buybackPrice: target.high_yen, autoPrices } }, ...options }, fn);

  await open({ buybackPrice: true, fleaPrice: false }, { marketData: next }, async (page) => {
    await page.waitForFunction((yen) => Number(document.getElementById('buybackPrice').value) === yen, target.high_yen + 1000);
    assert.equal(await page.locator('#fleaPrice').inputValue(), '9100');
    assert.ok(await page.locator('#fleaPriceRefTag').isHidden());
    assert.ok(await page.locator('[data-sync-price="buybackPrice"]').isHidden());
    await page.locator('[data-sync-price="fleaPrice"]').click();
    assert.equal(toNumber(await page.locator('#fleaPrice').inputValue()), fleaReferenceFor({ ...target, high_yen: target.high_yen + 1000 }));
    assert.ok(await page.locator('#fleaPriceRefTag').isVisible());
  });
  // 入力元の記録がない旧版の保存額は、書き換えない
  await open(undefined, { marketData: next }, async (page) => {
    await page.locator('#marketContext').waitFor();
    assert.equal(await page.locator('#buybackPrice').inputValue(), String(target.high_yen));
    assert.equal(await page.locator('#fleaPrice').inputValue(), '9100');
  });
  // その日の相場にないBOXは、保存した額で計算し、選択を残す
  await open({ buybackPrice: true, fleaPrice: true }, { marketData: { ...market, items: market.items.filter((i) => i.id !== target.id) } }, async (page) => {
    await page.waitForFunction(() => /今日の相場にない/.test(document.getElementById('boxSearchStatus').textContent));
    assert.equal(await page.locator('#buybackPrice').inputValue(), String(target.high_yen));
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('tcg_profit_lab_sell_v2')));
    assert.equal(stored.boxId, target.id);
    assert.deepEqual(stored.autoPrices, { buybackPrice: true, fleaPrice: true });
  });
});

check('売却比較: 選んだBOXは、欄を空にすると外れて金額が残る', () =>
  withPage('', {}, async (page) => {
    await page.locator('#boxSearch').fill('メガブレイブ');
    await page.locator('#boxSearchList [data-index]').first().click();
    const price = await page.locator('#buybackPrice').inputValue();
    await page.locator('#boxSearch').fill('');
    await page.locator('#fleaPrice').focus();
    await page.locator('#marketContext').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#buybackPrice').inputValue(), price);
    assert.ok(await page.locator('#fleaPriceRefTag').isHidden());
  }));

check('相場表のリンクから来ると、BOXの情報と「参考価格を入れる」が出る', async () => {
  const target = boxOf('テラスタルフェスex');
  const query = new URLSearchParams({ type: 'box', name: target.name, buyback: target.high_yen });
  await withPage(`sell-compare.html?${query}`, {}, async (page) => {
    await page.locator('#marketContext').waitFor();
    assert.equal(await page.locator('#buybackPrice').inputValue(), String(target.high_yen));
    assert.equal(await page.locator('#fleaPrice').inputValue(), '');
    await page.locator('[data-sync-price="fleaPrice"]').click();
    assert.equal(toNumber(await page.locator('#fleaPrice').inputValue()), fleaReferenceFor(target));
  });
});

check('広告: 結果の下に、PR表記・計測画像・Amazonの表示文と、正しいリンクが出る', () =>
  withPage('', {}, async (page) => {
    const box = page.locator('#sellRecBox');
    assert.ok(await page.locator('#prDisclosureBar').isVisible());
    assert.match(await page.locator('#prDisclosureBar').innerText(), /アフィリエイト広告.*AIを使っています/);
    assert.ok(await box.locator('.pr-tag').isVisible());
    assert.match(await box.textContent(), /Amazon のアソシエイトとして/);
    const linksOf = (selector) => box.locator(selector).evaluateAll((els) => els.map((a) => [a.href, a.rel, a.target]));
    const offers = await linksOf('.rec-item a');
    const supplies = await linksOf('.kit-item');
    assert.equal(offers.length, 1);
    assert.equal(supplies.length, 2);
    for (const [href] of offers) assert.match(href, /^https:\/\/px\.a8\.net\/svt\/ejp\?a8mat=/);
    for (const [href] of supplies) {
      assert.ok(href.startsWith('https://www.amazon.co.jp/'), href);
      assert.equal(new URL(href).searchParams.get('tag'), AMAZON_TRACKING_ID);
    }
    for (const [, rel, target] of [...offers, ...supplies]) {
      assert.equal(rel, 'sponsored nofollow noopener');
      assert.equal(target, '_blank');
    }
    assert.equal(await box.locator('img.aff-pixel').count(), 1);
    // 入力のたびに計測画像を読み直さない
    await box.locator('.rec-item').first().evaluate((node) => { node.dataset.kept = '1'; });
    await page.locator('#packingCost').evaluate((input) => { input.dispatchEvent(new Event('input', { bubbles: true })); });
    assert.equal(await box.locator('.rec-item[data-kept]').count(), 1);
  }));

check('広告: 種類を替えると、買い取っているサービスと、合う用品に入れ替わる', () =>
  withPage('sell-compare.html', {}, async (page) => {
    const box = page.locator('#sellRecBox');
    const expected = {
      single: [/もえたく/, /ふるいち/, /トップローダー/],
      psa: [/もえたく/, /鑑定ケース用スリーブ/],
      bulk: [/もえたく/, /段ボール箱/],
      box: [/もえたく/, /未開封BOX用ケース/],
    };
    for (const [type, patterns] of Object.entries(expected)) {
      await page.locator(`[data-item-preset="${type}"]`).click();
      await page.locator('#fleaPrice').fill('5000');
      await page.locator('#buybackPrice').fill('20000');
      const text = await box.textContent();
      for (const pattern of patterns) assert.match(text, pattern, type);
      if (type !== 'single') assert.doesNotMatch(text, /ふるいち/, type);
      // フリマが得なら、買取サービスを勧めない
      await page.locator('#fleaPrice').fill('40000');
      assert.equal(await box.locator('.rec-item').count(), 0, type);
      assert.ok((await box.locator('.kit-item').count()) >= 2, type);
    }
  }));

check('広告: どの計算ページも、用品の一覧に印と表示文がつき、アイコンが読み込める', async () => {
  const lists = { '': 1, 'sell-compare.html': 3, 'psa.html': 2, 'oripa.html': 1, 'portfolio.html': 1 };
  for (const [path, count] of Object.entries(lists)) {
    await withPage(path, {}, async (page) => {
      assert.equal(await page.locator('[data-kit]:visible').count(), count, path);
      assert.equal(await page.locator('[data-kit]:visible:empty').count(), 0, path);
      assert.ok(await page.locator('[data-kit-only] .pr-tag').first().isVisible(), path);
      assert.match(await page.locator('[data-kit-disclosure]:visible').textContent(), /Amazon のアソシエイトとして/, path);
      const icon = await page.locator('.kit-icon use').first().evaluate(async (use) => {
        const [file, id] = use.getAttribute('href').split('#');
        const res = await fetch(file);
        return res.ok && (await res.text()).includes(`id="${id}"`);
      });
      assert.ok(icon, path);
    });
  }
});

check('トップの「梱包のしかたを見る」から、梱包の説明が見出しごと見える', () =>
  withPage('', {}, async (page) => {
    await page.getByRole('link', { name: /梱包のしかたを見る/ }).first().click();
    await page.waitForURL(/sell-compare\.html#packing$/);
    await page.waitForFunction(() => {
      const heading = document.getElementById('packingTitle').getBoundingClientRect();
      const header = document.querySelector('.site-header').getBoundingClientRect();
      return heading.top >= Math.max(header.bottom, 0) && heading.bottom < window.innerHeight;
    });
  }));

check('売却比較: 共有リンクを開くと同じ結果になる', () =>
  withPage('', {}, async (page, _response, context) => {
    await page.locator('#fleaPrice').fill('23456');
    await page.locator('#buybackPrice').fill('19800');
    const headline = await page.locator('#verdictHeadline').textContent();
    await page.locator('#sellCopyBtn').click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    const link = copied.match(/https?:\/\/\S+/)[0];
    const other = await context.newPage();
    assert.ok(link.startsWith(`${SITE_CONFIG.siteUrl}/`), link);
    await other.goto(link.replace(`${SITE_CONFIG.siteUrl}/`, base));
    assert.equal(await other.locator('#verdictHeadline').textContent(), headline);
    const intent = new URL(await page.locator('#sellShareBtn').getAttribute('href'));
    assert.ok(intent.hostname.endsWith('x.com') || intent.hostname.endsWith('twitter.com'));
  }));

check('更新前に保存された入力は残り、料金だけ最新になる', async () => {
  await withPage('', { storage: { tcg_profit_lab_sell_v2: { itemPreset: 'box', fleaPrice: 20000, buybackPrice: 15000, platformId: 'mercari', feeRate: 12, shippingPreset: 'takkyubin_compact', shippingCost: 999, packingCost: 120 } } }, async (page) => {
    assert.equal(await page.locator('#fleaPrice').inputValue(), '20000');
    assert.equal(await page.locator('#feeRate').inputValue(), '10');
    assert.equal(await page.locator('#shippingCost').inputValue(), '520');
  });
  await withPage('psa.html', { storage: { tcg_profit_lab_psa_v2: { planId: 'jp_value', rawCardCost: 7000, pricePsa10: 30000, gradingFee: 5980, cardCount: 3, totalShippingCost: 2500, sellFeeRate: 10, sellShipping: 210, pricePsa9: 9000, pricePsa8: 5000, probPsa10: 60 } } }, async (page) => {
    assert.equal(await page.locator('#rawCardCost').inputValue(), '7000');
    assert.equal(await page.locator('#gradingFee').inputValue(), '4980');
  });
});

check('PSA: 申告上限を超えると警告し、押すとプランが切り替わる', () =>
  withPage('psa.html', {}, async (page) => {
    await page.locator('#pricePsa10').fill('120000');
    await page.locator('#psaPlanAlert [data-switch-plan]').click();
    assert.equal(await page.locator('#psaPlanSelect').inputValue(), 'jp_standard');
    assert.equal(await page.locator('#gradingFee').inputValue(), '9980');
    assert.ok(await page.locator('#psaPlanAlert').isHidden());
    await page.locator('#pricePsa10').fill('');
    assert.doesNotMatch(await page.locator('main').textContent(), /NaN|undefined|Infinity/);
  }));

check('PSA: 鑑定枚数の実績から取得率を反映し、次に開いても残る', () =>
  withPage('psa.html', {}, async (page) => {
    await page.locator('.inline-helper summary').click();
    await page.locator('#popPsa10').fill('8818');
    await page.locator('#popTotal').fill('10000');
    assert.equal(await page.locator('#probPsa10Label').textContent(), '88%');
    assert.match(await page.locator('#psaSensitivityBody .is-current').textContent(), /88%/);
    await page.locator('#popTotal').fill('100');
    assert.match(await page.locator('#popResult').textContent(), /合計以下/);
    assert.equal(await page.locator('#probPsa10Label').textContent(), '88%');
    await page.reload();
    assert.equal(await page.locator('#probPsa10Label').textContent(), '88%');
  }));

check('オリパ: 当たりの入れすぎと0円をエラーにし、直すと結果が戻る', () =>
  withPage('oripa.html', {}, async (page) => {
    await page.locator('#oripaTotalPacks').fill('5');
    assert.match(await page.locator('#oripaVerdictHeadline').textContent(), /総口数を超えています/);
    assert.ok(await page.locator('#gachaDraw10Btn').isDisabled());
    await page.locator('#oripaTotalPacks').fill('100');
    await page.locator('#oripaUnitPrice').fill('0');
    assert.match(await page.locator('#oripaVerdictHeadline').textContent(), /1口価格/);
    await page.locator('#oripaUnitPrice').fill('1000');
    assert.match(await page.locator('#oripaReturnRate').textContent(), /98\.2%/);
    await page.locator('#gachaDraw10Btn').click();
    assert.ok((await page.locator('#gachaResults > *').count()) >= 10);
    assert.doesNotMatch(await page.locator('main').textContent(), /NaN|undefined|Infinity/);
  }));

check('BOX管理: 追加・保存・削除・元に戻すができ、名前のタグは実行されない', () =>
  withPage('portfolio.html', {}, async (page) => {
    await page.locator('#pfToggleFormBtn').click();
    await page.locator('#pfName').fill('<img src=x onerror=alert(1)>');
    await page.locator('#pfQuantity').fill('2');
    await page.locator('#pfBuyPrice').fill('5000');
    await page.locator('#pfCurrentPrice').fill('9000');
    await page.locator('#pfPriceBasis').selectOption('flea');
    await page.locator('#pfSubmitBtn').click();
    assert.equal(await page.locator('.pf-item-name').textContent(), '<img src=x onerror=alert(1)>');
    assert.equal(await page.locator('#pfTableContainer img').count(), 0);
    assert.equal(await page.locator('#pfTotalMarket').textContent(), '18,000円');
    assert.equal(await page.locator('#pfFleaNet').textContent(), '15,160円');
    await page.reload();
    assert.equal(await page.locator('.pf-item-card').count(), 1);
    await page.locator('[data-delete-item]').click();
    assert.equal(await page.locator('.pf-item-card').count(), 0);
    await page.locator('#pfNoticeUndoBtn').click();
    assert.equal(await page.locator('.pf-item-card').count(), 1);
  }));

check('BOX管理: 出力したCSVをそのまま読み込める', () =>
  withPage('portfolio.html', { viewport: PC }, async (page) => {
    await page.locator('#pfLoadSampleBtn').click();
    assert.equal(await page.locator('.pf-item-card').count(), 3);
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#pfExportCsvBtn').click()]);
    const file = await download.path();
    await page.locator('#pfClearAllBtn').click();
    assert.equal(await page.locator('.pf-item-card').count(), 0);
    await page.locator('#pfImportCsvInput').setInputFiles({ name: 'box.csv', mimeType: 'text/csv', buffer: await readFile(file) });
    await page.locator('.pf-item-card').first().waitFor();
    assert.equal(await page.locator('.pf-item-card').count(), 3);
  }));

const HOLDING = { id: 'h1', name: 'メガブレイブ', category: 'box', condition: 'シュリンク有', quantity: 3, buyPrice: 5400, currentPrice: 9000, priceBasis: 'flea', note: '' };

check('BOX管理: 売れた分が保有から減り、利益が年ごとに残る。元に戻す・保有に戻すもできる', () =>
  withPage('portfolio.html', { storage: { tcg_profit_lab_portfolio_v1: [HOLDING] } }, async (page) => {
    const sold = () => page.evaluate(() => JSON.parse(localStorage.getItem('tcg_profit_lab_sales_v1') || '[]').length);
    await page.locator('[data-sell-item]').click();
    assert.equal(await page.locator('#salePrice').inputValue(), '9000');
    assert.equal(await page.locator('#saleFee').inputValue(), '900');
    await page.locator('#saleQuantity').fill('2');
    assert.equal(await page.locator('#saleFee').inputValue(), '1800');
    assert.equal(await page.locator('#saleShipping').inputValue(), '1040');
    assert.match(await page.locator('#salePreview').textContent(), /手取り 15,160円 ／ 利益 \+4,360円/);
    // 手で直した送料は、売値を変えても上書きしない
    await page.locator('#saleShipping').fill('750');
    await page.locator('#salePrice').fill('10000');
    assert.equal(await page.locator('#saleShipping').inputValue(), '750');
    assert.equal(await page.locator('#saleFee').inputValue(), '2000');
    await page.locator('#saleDate').fill('2026-03-05');
    await page.locator('#saleForm button[type="submit"]').click();
    assert.match(await page.locator('#pfTableContainer').textContent(), /× 1点/);
    assert.equal(await page.locator('#saleProfit').textContent(), '+6,450円');
    await page.reload();
    assert.equal(await page.locator('#saleList .pf-item-card').count(), 1);
    assert.deepEqual(await page.locator('#saleYearSelect option').allTextContents(), ['全期間', '2026年']);

    await page.locator('[data-delete-sale]').click();
    assert.equal(await sold(), 0);
    await page.locator('#pfNoticeUndoBtn').click();
    assert.equal(await sold(), 1);
    await page.locator('[data-restore-sale]').click();
    assert.equal(await sold(), 0);
    assert.equal(await page.locator('#pfTableContainer .pf-item-card').count(), 1);
    assert.match(await page.locator('#pfTableContainer').textContent(), /× 3点/);
  }));

check('BOX管理: 全部売れたら保有リストから消え、元に戻すと両方戻る', () =>
  withPage('portfolio.html', { storage: { tcg_profit_lab_portfolio_v1: [{ ...HOLDING, quantity: 1 }] } }, async (page) => {
    await page.locator('[data-sell-item]').click();
    await page.locator('#saleChannel').selectOption('buyback');
    assert.equal(await page.locator('#saleFee').inputValue(), '0');
    // 保有数より多くは売れない
    await page.locator('#saleQuantity').fill('2');
    await page.locator('#saleForm button[type="submit"]').click();
    assert.ok(await page.locator('#saleFormPanel').isVisible());
    await page.locator('#saleQuantity').fill('1');
    await page.locator('#saleForm button[type="submit"]').click();
    assert.equal(await page.locator('#pfTableContainer .pf-item-card').count(), 0);
    assert.equal(await page.locator('#saleProfit').textContent(), '+3,600円');
    await page.locator('#pfNoticeUndoBtn').click();
    assert.equal(await page.locator('#pfTableContainer .pf-item-card').count(), 1);
    assert.equal(await page.locator('#saleList .pf-item-card').count(), 0);
  }));

check('BOX管理: 保有にないものの売却も記録でき、CSVを出力して読み戻せる', () =>
  withPage('portfolio.html', { viewport: PC }, async (page) => {
    await page.locator('#saleAddBtn').click();
    await page.locator('#saleName').fill('<b>リザードン</b>');
    await page.locator('#saleCategory').selectOption('single');
    await page.locator('#salePrice').fill('20000');
    await page.locator('#saleBuyPrice').fill('12000');
    await page.locator('#saleForm button[type="submit"]').click();
    assert.equal(await page.locator('#saleList .pf-item-name').textContent(), '<b>リザードン</b>');
    assert.equal(await page.locator('#saleProfit').textContent(), '+5,820円');
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#saleExportBtn').click()]);
    const buffer = await readFile(await download.path());
    await page.locator('[data-delete-sale]').click();
    const upload = () => page.locator('#pfImportCsvInput').setInputFiles({ name: 'sales.csv', mimeType: 'text/csv', buffer });
    await upload();
    await page.locator('#saleList .pf-item-card').waitFor();
    assert.equal(await page.locator('#saleProfit').textContent(), '+5,820円');
    await upload();
    await page.waitForFunction(() => /すべて登録済み/.test(document.getElementById('pfNoticeText').textContent));
    assert.equal(await page.locator('#saleList .pf-item-card').count(), 1);
    assert.equal(await page.locator('#pfTableContainer .pf-item-card').count(), 0);
  }));

check('相場表で入れた箱数を、BOX管理に取り込める', async () => {
  const target = boxOf('ハドウシーカー');
  await withPage('portfolio.html?import=market', { storage: { [MARKET_HOLDINGS_KEY]: { [target.id]: 2 } } }, async (page) => {
    await page.locator('.pf-item-card').first().waitFor();
    assert.equal(await page.locator('.pf-item-card').count(), 1);
    assert.equal(await page.locator('.pf-item-name').textContent(), target.name);
    assert.ok(!page.url().includes('import=market'));
  });
});

check('相場データを読めない日でも、計算ツールは動く', async () => {
  await withPage('', { blockMarket: true }, async (page) => {
    await page.locator('#fleaPrice').fill('14000');
    assert.match(await page.locator('#verdictHeadline').textContent(), /1,460円/);
  });
  await withPage('portfolio.html', { blockMarket: true }, async (page) => {
    await page.locator('#pfLoadSampleBtn').click();
    assert.equal(await page.locator('.pf-item-card').count(), 3);
  });
});

check('BOX管理: 持っている種類に合う保管用品と、買い取っているサービスだけが出る', async () => {
  const holding = (name, category, currentPrice, priceBasis) => ({ id: name, name, category, condition: '', quantity: 1, buyPrice: 5000, currentPrice, priceBasis, note: '' });
  const open = (holdings, fn) => withPage('portfolio.html', { storage: { tcg_profit_lab_portfolio_v1: holdings } }, async (page) => fn(await page.locator('#pfRecBox').textContent()));
  await open([holding('ピカチュウ PSA10', 'psa', 30000, 'buyback')], (text) => {
    assert.match(text, /もえたく/);
    assert.match(text, /鑑定品の収納ケース/);
    assert.doesNotMatch(text, /ふるいち|未開封BOX用ケース/);
  });
  await open([holding('ピカチュウ SAR', 'single', 30000, 'flea')], (text) => {
    assert.match(text, /マグネットローダー/);
    assert.doesNotMatch(text, /もえたく|ふるいち/);
  });
});

let failed = 0;
const queue = [...cases];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      try {
        await next.fn();
      } catch (err) {
        failed += 1;
        console.log(`✗ ${next.name}\n    ${String(err.message).split('\n').slice(0, 6).join('\n    ')}`);
      }
    }
  })
);
await browser.close();
server.close();
console.log(`${cases.length - failed}/${cases.length} 件 成功`);
process.exit(failed ? 1 : 0);
