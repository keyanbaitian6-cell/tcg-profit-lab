// BOX管理の「売却の記録」（手数料の見積もり・年ごとの集計・CSV）と、鑑定枚数からの取得率
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePsaSimulation,
  calculateSale,
  estimateSaleCosts,
  isSalesCsv,
  mergeSales,
  normalizeDate,
  parsePortfolioCsv,
  parseSalesCsv,
  portfolioToCsv,
  psa10RateFromPopulation,
  salesToCsv,
  summarizeSales,
} from '../js/calculators.js';

const sale = (over = {}) => ({
  soldOn: '2026-12-01', name: 'メガブレイブ', category: 'box', condition: 'シュリンク有', quantity: 1,
  channel: 'mercari', sellPrice: 9000, fee: 900, shipping: 520, buyPrice: 5400, note: '', ...over,
});

test('手数料は売った先の料率で、1点ごとに切り捨てて数量分を足す', () => {
  assert.deepEqual(estimateSaleCosts({ channel: 'mercari', sellPrice: 9999, quantity: 2, category: 'box' }), { fee: 1998, shipping: 1040 });
  assert.deepEqual(estimateSaleCosts({ channel: 'yahoo_flea', sellPrice: 10000, quantity: 1, category: 'single' }), { fee: 500, shipping: 180 });
  // スニダンは20万円を超えると、区切りの額まで切り下げてから料率を掛ける
  assert.equal(estimateSaleCosts({ channel: 'snkrdunk', sellPrice: 250000, quantity: 1, category: 'psa' }).fee, 19000);
  assert.deepEqual(estimateSaleCosts({ channel: 'buyback', sellPrice: 9000, quantity: 3, category: 'box' }), { fee: 0, shipping: 0 });
});

test('利益は、売上から手数料・送料・取得費を引いた額になる', () => {
  const s = calculateSale(sale({ quantity: 2, fee: 1800, shipping: 1040 }));
  assert.deepEqual([s.revenue, s.net, s.costBasis, s.profit], [18000, 15160, 10800, 4360]);
  assert.equal(calculateSale(sale({ sellPrice: 5000, fee: 500 })).profit, -1420);
});

test('壊れた値が保存されていても、数字が崩れない', () => {
  const s = calculateSale({ name: 'x', quantity: 'abc', sellPrice: -5, fee: null, channel: '?', category: '?', soldOn: '2026-13-40' });
  assert.deepEqual([s.quantity, s.sellPrice, s.profit, s.channel, s.category, s.soldOn], [1, 0, 0, 'other', 'box', '']);
  assert.equal(summarizeSales(null).profit, 0);
});

test('年ごとの集計は、売れた日の年で分ける', () => {
  const sales = [sale(), sale({ soldOn: '2025-12-31', sellPrice: 7000, fee: 700 }), sale({ soldOn: '2026-01-01', channel: 'buyback', fee: 0, shipping: 0 })];
  const y2026 = summarizeSales(sales, '2026');
  assert.deepEqual(y2026.years, ['2026', '2025']);
  assert.deepEqual(y2026.rows.map((r) => r.soldOn), ['2026-12-01', '2026-01-01']);
  assert.deepEqual([y2026.revenue, y2026.sellingCosts, y2026.costBasis, y2026.profit], [18000, 1420, 10800, 5780]);
  assert.equal(summarizeSales(sales).rows.length, 3);
});

test('日付は、Excelで保存し直した書き方も読み、実在しない日は受け付けない', () => {
  assert.equal(normalizeDate('2026/1/5'), '2026-01-05');
  assert.equal(normalizeDate('２０２６年１２月２４日'), '2026-12-24');
  for (const bad of ['2026-02-30', '2026-13-01', '12/24', '', null]) assert.equal(normalizeDate(bad), '');
});

test('売却の記録のCSVは、出力してそのまま読み戻せる', () => {
  const sales = [sale({ name: '=SUM(A1),"x"', note: '取引\n番号' }), sale({ soldOn: '2025-05-05', channel: 'buyback', fee: 0, shipping: 0 })];
  const csv = `\uFEFF${salesToCsv(sales)}`;
  assert.ok(csv.includes(`"'=SUM(A1),""x"""`), '数式として実行されない形にする');
  assert.ok(isSalesCsv(csv));
  assert.deepEqual(parseSalesCsv(csv).sort((a, b) => b.soldOn.localeCompare(a.soldOn)), sales);
  assert.equal(salesToCsv(sales, '2025').split('\r\n').length, 2);
  assert.equal(mergeSales(sales, parseSalesCsv(csv)).added, 0);
  // 保有リストのCSVとは取り違えない
  const holdings = portfolioToCsv([{ name: 'BOX', quantity: 1, buyPrice: 1, currentPrice: 2 }]);
  assert.equal(isSalesCsv(holdings), false);
  assert.equal(parsePortfolioCsv(holdings).length, 1);
});

test('鑑定枚数から取得率を出し、計算できない組み合わせは null', () => {
  assert.equal(psa10RateFromPopulation(8818, 10000), 88);
  assert.equal(psa10RateFromPopulation(0, 10), 0);
  for (const [a, b] of [[11, 10], [1, 0], ['x', 10], [-1, 10]]) assert.equal(psa10RateFromPopulation(a, b), null);
});

test('PSAの表には、いま選んでいる確率の行が必ず入る', () => {
  const rates = (probPsa10) => calculatePsaSimulation({ probPsa10, rawCardCost: 1, pricePsa10: 2, cardCount: 1 }).sensitivityTable.map((r) => r.psa10Rate);
  assert.deepEqual(rates(70), [40, 50, 60, 70, 80, 90]);
  assert.deepEqual(rates(88), [40, 50, 60, 70, 80, 88, 90]);
});
