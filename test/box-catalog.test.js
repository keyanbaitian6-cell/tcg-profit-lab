import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MARKET_INDEX_URL,
  normalizeMarketIndex,
  loadMarketIndex,
  boxPriceUpdates,
  formatMonthDay,
  formatReleaseMonth,
  FLEA_MARKUP_MIN_PCT,
  FLEA_MARKUP_MAX_PCT,
  fleaMarkupPctFor,
  estimateFleaReferencePrice,
} from '../js/box-catalog.js';

const sample = {
  schema_version: 2,
  as_of_date: '2026-11-27',
  items: [
    { id: 'ハドウシーカー', name: 'ハドウシーカー', series: 'MEGA', set_code: 'M7', release_date: '2026-11-27', high_yen: 7000, median_yen: 6500, store_count: 4 },
    { id: 'バイオレットex', name: 'バイオレットex', series: 'SV', set_code: 'SV1V', release_date: '2023-01-20', high_yen: 9500, median_yen: 9500, store_count: 3 },
    { id: 'スカーレットex', name: 'スカーレットex', series: 'SV', set_code: 'SV1S', release_date: '2023-01-20', high_yen: 13500, median_yen: 13400, store_count: 5, condition_inferred: true },
    { id: 'メガブレイブ', name: 'メガブレイブ', series: 'MEGA', set_code: 'M1L', release_date: '2025-08-01', high_yen: 7000, median_yen: 6800, store_count: 6 },
    { id: '日付なし', name: '日付なし', series: '旧裏・その他', high_yen: 1000000 },
    { id: '価格なし', name: '価格なし', series: 'SV', release_date: '2023-03-10', high_yen: null },
    { id: 'スカーレットex', name: '重複', series: 'SV', release_date: '2023-01-20', high_yen: 1 },
  ],
};

test('normalizeMarketIndex lists series and boxes newest first, undated last', () => {
  const data = normalizeMarketIndex(sample);
  assert.equal(data.asOf, '2026-11-27');
  assert.deepEqual(
    data.groups.map((g) => g.label),
    ['MEGA', 'SV', '旧裏・その他']
  );
  assert.deepEqual(
    data.groups[0].boxes.map((b) => b.name),
    ['ハドウシーカー', 'メガブレイブ']
  );
  assert.deepEqual(
    data.groups[1].boxes.map((b) => b.name),
    ['スカーレットex', 'バイオレットex'] // 同日発売は弾番号順（SV1S → SV1V）
  );
  assert.equal(data.boxes[data.boxes.length - 1].name, '日付なし');
  const scarlet = data.boxes.find((b) => b.id === 'スカーレットex');
  assert.equal(scarlet.buybackHigh, 13500);
  assert.equal(scarlet.buybackMedian, 13400);
  assert.equal(scarlet.conditionInferred, true);
  assert.ok(!data.boxes.some((b) => b.name === '価格なし' || b.name === '重複'));
  assert.equal(data.boxes.find((b) => b.name === '日付なし').releaseDate, '');
});

test('normalizeMarketIndex rejects unexpected data', () => {
  assert.throws(() => normalizeMarketIndex(null));
  assert.throws(() => normalizeMarketIndex({ items: 'x' }));
});

test('loadMarketIndex fetches the public index and reports HTTP errors', async () => {
  let requested = '';
  const ok = await loadMarketIndex(async (url) => {
    requested = url;
    return { ok: true, json: async () => sample };
  });
  assert.equal(requested, MARKET_INDEX_URL);
  assert.equal(ok.boxes.length, 5);
  await assert.rejects(() => loadMarketIndex(async () => ({ ok: false, status: 404 })));
});

test('formatting helpers', () => {
  assert.equal(formatMonthDay('2026-11-08'), '11/8');
  assert.equal(formatReleaseMonth('2023-01-20'), '2023/01');
  assert.equal(formatReleaseMonth(''), '');
});

test('買取価格が全件欠落したときは相場の取得失敗として扱う', async () => {
  const empty = { ...sample, items: [{ name: '価格なし', high_yen: null }] };
  await assert.rejects(() => loadMarketIndex(async () => ({ ok: true, json: async () => empty })), /利用できる買取相場/);
});

test('再訪時は選択中のBOXの新しい最高値から両方の自動入力額を再計算する', () => {
  const auto = { buybackPrice: true, fleaPrice: true };
  const box = { id: 'ハドウシーカー', buybackHigh: 6050 };
  assert.deepEqual(boxPriceUpdates(box, auto), { buybackPrice: 6050, fleaPrice: 6800 });
  assert.deepEqual(boxPriceUpdates({ ...box, buybackHigh: 6200 }, auto), { buybackPrice: 6200, fleaPrice: 7000 });
  assert.deepEqual(boxPriceUpdates(null, auto), {});
});

test('手入力した欄や入力元が不明な旧版の保存額は上書きしない', () => {
  const box = { id: 'ハドウシーカー', buybackHigh: 6200 };
  assert.deepEqual(boxPriceUpdates(box, { buybackPrice: true, fleaPrice: false }), { buybackPrice: 6200 });
  assert.deepEqual(boxPriceUpdates(box, { buybackPrice: false, fleaPrice: true }), { fleaPrice: 7000 });
  assert.deepEqual(boxPriceUpdates(box, { buybackPrice: false, fleaPrice: false }), {});
  assert.deepEqual(boxPriceUpdates(box, undefined), {});
});

test('flea reference price adds the given markup %, rounded to 100 yen', () => {
  assert.equal(estimateFleaReferencePrice(7000, 10), 7700);
  assert.equal(estimateFleaReferencePrice(6475, 10), 7100); // 7,122.5 → 7,100
  assert.equal(estimateFleaReferencePrice(45000, 15), 51800); // 51,750 → 51,800
  assert.equal(estimateFleaReferencePrice(7000, 5), 7400); // 7,350 → 7,400
  assert.equal(estimateFleaReferencePrice(0, 10), 0);
  assert.equal(estimateFleaReferencePrice('x', 10), 0);
});

test('markup % is a stable integer between 5 and 15 and spreads across boxes', () => {
  assert.equal(FLEA_MARKUP_MIN_PCT, 5);
  assert.equal(FLEA_MARKUP_MAX_PCT, 15);
  const ids = ['ハドウシーカー', 'メガブレイブ', 'ポケモンカード151', '30th CELEBRATION', 'スカーレットex', 'バイオレットex', 'インフェルノX', 'アビスアイ', 'ムニキスゼロ', 'ニンジャスピナー'];
  const seen = new Set();
  for (const id of ids) {
    const pct = fleaMarkupPctFor(id);
    assert.ok(Number.isInteger(pct) && pct >= 5 && pct <= 15, `${id}: ${pct}`);
    assert.equal(fleaMarkupPctFor(id), pct, 'same id must give the same %');
    seen.add(pct);
  }
  assert.ok(seen.size >= 4, `markups should vary across boxes (got ${[...seen]})`);
});
