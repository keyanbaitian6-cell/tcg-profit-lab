import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MARKET_INDEX_URL,
  normalizeMarketIndex,
  loadMarketIndex,
  formatMonthDay,
  formatReleaseMonth,
  FLEA_REFERENCE_RATE,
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

test('normalizeMarketIndex groups series by first release and sorts boxes by release date', () => {
  const data = normalizeMarketIndex(sample);
  assert.equal(data.asOf, '2026-11-27');
  assert.deepEqual(
    data.groups.map((g) => g.label),
    ['SV', 'MEGA', '旧裏・その他']
  );
  assert.deepEqual(
    data.groups[0].boxes.map((b) => b.name),
    ['スカーレットex', 'バイオレットex'] // 同日発売は弾番号順（SV1S → SV1V）
  );
  assert.deepEqual(
    data.groups[1].boxes.map((b) => b.name),
    ['メガブレイブ', 'ハドウシーカー']
  );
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

test('flea reference price is buyback high +10%, rounded to 100 yen', () => {
  assert.equal(FLEA_REFERENCE_RATE, 1.1);
  assert.equal(estimateFleaReferencePrice(7000), 7700);
  assert.equal(estimateFleaReferencePrice(6475), 7100); // 7,122.5 → 7,100
  assert.equal(estimateFleaReferencePrice(45000), 49500);
  assert.equal(estimateFleaReferencePrice(6550), 7200); // 7,205 → 7,200
  assert.equal(estimateFleaReferencePrice(0), 0);
  assert.equal(estimateFleaReferencePrice('x'), 0);
});
