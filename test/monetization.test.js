import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  AFFILIATE_OFFERS,
  AMAZON_ITEMS,
  AMAZON_KITS,
  AMAZON_TRACKING_ID,
  getActiveOffers,
  getAmazonBoxPrice,
  getAmazonKit,
  getTrackingPixelUrl,
} from '../js/monetization.js';
import { renderContextualRecommendation } from '../js/common.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
// トラッキングIDを空にして、Amazonのリンクを止めているあいだは飛ばす
const amazon = { skip: AMAZON_TRACKING_ID === '' };

test('getTrackingPixelUrl accepts only https pixel URLs', () => {
  const a8 = 'https://www13.a8.net/0.gif?a8mat=TEST';
  assert.equal(getTrackingPixelUrl({ pixelUrl: `  ${a8} ` }), a8);
  assert.equal(getTrackingPixelUrl({ pixelUrl: 'http://www13.a8.net/0.gif?a8mat=TEST' }), '');
  assert.equal(getTrackingPixelUrl({ pixelUrl: 'javascript:alert(1)' }), '');
  assert.equal(getTrackingPixelUrl({ pixelUrl: '' }), '');
  assert.equal(getTrackingPixelUrl({}), '');
  assert.equal(getTrackingPixelUrl(null), '');
});

test('every configured offer with a pixel also has a link URL', () => {
  for (const [category, list] of Object.entries(AFFILIATE_OFFERS)) {
    for (const offer of list) {
      if (getTrackingPixelUrl(offer)) {
        assert.ok(getActiveOffers(category).includes(offer), `${category}: ${offer.title} has pixelUrl but no url`);
      }
    }
  }
});

test('買取サービスは、選んだ種類を買い取っているものだけを出す', () => {
  const providers = (itemType) => getActiveOffers('buyback', itemType).map((offer) => offer.provider);
  const moetaku = 'A8.net（もえたく！）';
  const furuichi = 'A8.net（ふるいち トレカ買取）';
  assert.deepEqual(providers('single'), [moetaku, furuichi]);
  // ふるいちは、未開封品と鑑定品を買い取っていない
  for (const itemType of ['box', 'psa', 'bulk']) assert.deepEqual(providers(itemType), [moetaku]);
});

test('Amazonの用品は、リンク先・トラッキングID・アイコンがそろっている', amazon, () => {
  assert.match(AMAZON_TRACKING_ID, /^[a-z0-9-]+-22$/);
  const icons = read('assets/kit-icons.svg');
  for (const [key, item] of Object.entries(AMAZON_ITEMS)) {
    const url = new URL(item.url);
    assert.equal(url.origin, 'https://www.amazon.co.jp', key);
    assert.match(url.pathname, /^\/(s|dp\/[A-Z0-9]{10}\/ref=nosim)$/, key);
    assert.deepEqual(url.searchParams.getAll('tag'), [AMAZON_TRACKING_ID], key);
    assert.ok(icons.includes(`<symbol id="${item.icon}"`), `${key}: アイコン ${item.icon} がない`);
  }
  assert.match(AMAZON_ITEMS.boxCase.url, /\/dp\/B0BS226SYW\//);
  assert.match(AMAZON_ITEMS.magnetLoader.url, /\/dp\/B09N96XZMN\//);
});

test('用品の一覧は、設定にある商品だけを使い、価格や評価を書いていない', amazon, () => {
  for (const [name, entries] of Object.entries(AMAZON_KITS)) {
    assert.equal(getAmazonKit(name).length, entries.length, name);
    for (const { item, note } of entries) {
      assert.ok(AMAZON_ITEMS[item], `${name}: ${item} が AMAZON_ITEMS にない`);
      assert.ok(note, `${name}: ${item} の説明がない`);
      assert.doesNotMatch(note, /円|★|星|レビュー|口コミ|最安|人気|No\.?1|おすすめ/, `${name}: ${note}`);
    }
  }
  assert.deepEqual(getAmazonKit('ない名前'), []);
});

test('用品の置き場所の名前が、HTMLとプログラムの間でずれていない', () => {
  const pages = readdirSync(root).filter((file) => file.endsWith('.html')).map(read).join('\n');
  const scripts = readdirSync(new URL('js/', root)).filter((file) => file.startsWith('page-')).map((file) => read(`js/${file}`)).join('\n');
  const placed = [...pages.matchAll(/data-kit="([^"]+)"/g)].map(([, name]) => name);
  assert.ok(placed.length >= 8);
  for (const name of placed) assert.ok(AMAZON_KITS[name], `data-kit="${name}" の設定がない`);
  for (const name of Object.keys(AMAZON_KITS)) {
    assert.ok(placed.includes(name) || scripts.includes(`'${name}'`), `${name} はどこにも置かれていない`);
  }
});

test('BOXの出品価格のリンクは、BOX名で検索する', amazon, () => {
  const keyword = (name) => new URL(getAmazonBoxPrice(name).url).searchParams.get('k');
  assert.equal(keyword('メガブレイブ'), 'ポケモンカードゲーム メガブレイブ BOX');
  assert.equal(keyword('ポケモンカード151'), 'ポケモンカード151 BOX');
  assert.equal(keyword('スペシャルBOX ポケモンセンターヒロシマ'), 'ポケモンカードゲーム スペシャルBOX ポケモンセンターヒロシマ');
  assert.equal(getAmazonBoxPrice('  '), null);
  assert.equal(getAmazonBoxPrice(undefined), null);
});

test('広告の枠は、中身に合わせてPR表記・計測画像・Amazonの表示文を出す', amazon, () => {
  const render = (options) => {
    const container = { innerHTML: '' };
    renderContextualRecommendation(container, { title: '売り方', fallbackTip: '役立つ説明', ...options });
    return container.innerHTML;
  };
  const count = (html, pattern) => html.match(pattern)?.length || 0;

  const both = render({ category: 'buyback', itemType: 'single', kit: getAmazonKit('shipSingle') });
  assert.match(both, /class="pr-tag">PR/);
  assert.equal(count(both, /class="aff-pixel"/g), 2);
  assert.equal(count(both, /class="kit-item"/g), AMAZON_KITS.shipSingle.length);
  assert.equal(count(both, /Amazon のアソシエイトとして/g), 1);
  assert.equal(count(both, /rel="sponsored nofollow noopener"/g), 2 + AMAZON_KITS.shipSingle.length);

  const offersOnly = render({ category: 'buyback' });
  assert.match(offersOnly, /class="pr-tag">PR/);
  assert.doesNotMatch(offersOnly, /Amazon のアソシエイトとして|役立つ説明/);

  const suppliesOnly = render({ kit: [null, ...getAmazonKit('shipBox')] });
  assert.match(suppliesOnly, /class="pr-tag">PR/);
  assert.match(suppliesOnly, /役立つ説明/);
  assert.equal(count(suppliesOnly, /class="aff-pixel"/g), 0);

  const noAds = render({});
  assert.doesNotMatch(noAds, /pr-tag|Amazon/);
  assert.match(noAds, /役立つ説明/);
});
