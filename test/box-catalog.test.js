import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOX_CATALOG,
  BOX_SERIES,
  PRICE_SOURCES,
  findBoxById,
  formatMonthDay,
  formatReleaseMonth,
  getPriceSource,
} from '../js/box-catalog.js';

test('box catalog is in release order with valid, unique entries', () => {
  const seriesIds = new Set(BOX_SERIES.map((s) => s.id));
  const ids = new Set();
  let prev = '';
  for (const box of BOX_CATALOG) {
    assert.match(box.releaseDate, /^\d{4}-\d{2}-\d{2}$/, box.name);
    assert.ok(box.releaseDate >= prev, `${box.name} is out of release order`);
    prev = box.releaseDate;
    assert.ok(!ids.has(box.id), `duplicate id ${box.id}`);
    ids.add(box.id);
    assert.ok(seriesIds.has(box.series), `${box.name} has unknown series`);
    assert.ok(Number.isInteger(box.fleaPrice) && box.fleaPrice > 0, `${box.name} fleaPrice`);
    assert.ok(Number.isInteger(box.buybackPrice) && box.buybackPrice > 0, `${box.name} buybackPrice`);
  }
});

test('price sources carry a date and an https URL', () => {
  for (const src of Object.values(PRICE_SOURCES)) {
    assert.match(src.asOf, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(src.url.startsWith('https://'));
  }
});

test('box catalog helpers', () => {
  assert.equal(findBoxById('sv2a').name, 'ポケモンカード151');
  assert.equal(findBoxById('nope'), null);
  assert.equal(formatMonthDay('2026-11-08'), '11/8');
  assert.equal(formatReleaseMonth('2023-01-20'), '2023/01');
});

test('per-box price source overrides keep the base label', () => {
  const m7 = getPriceSource(findBoxById('m7'), 'flea');
  assert.equal(m7.label, PRICE_SOURCES.flea.label);
  assert.equal(m7.asOf, '2026-11-27');
  assert.equal(getPriceSource(findBoxById('sv2a'), 'flea'), PRICE_SOURCES.flea);
  for (const box of BOX_CATALOG) {
    for (const kind of ['flea', 'buyback']) {
      const src = getPriceSource(box, kind);
      assert.match(src.asOf, /^\d{4}-\d{2}-\d{2}$/, `${box.name} ${kind}`);
      assert.ok(src.url.startsWith('https://'), `${box.name} ${kind}`);
    }
  }
});
