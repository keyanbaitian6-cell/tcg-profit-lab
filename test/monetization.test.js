import test from 'node:test';
import assert from 'node:assert/strict';
import { AFFILIATE_OFFERS, getActiveOffers, getTrackingPixelUrl } from '../js/monetization.js';
import { renderContextualRecommendation } from '../js/common.js';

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

test('combined buyback recommendations retain A8 pixels and disclose the Amazon links', () => {
  const container = { innerHTML: '' };
  const recommendation = { category: 'buyback', title: 'おすすめ' };

  renderContextualRecommendation(container, { ...recommendation, additionalCategory: 'supplies' });
  assert.match(container.innerHTML, /class="pr-tag">PR/);
  assert.match(container.innerHTML, /Amazon のアソシエイトとして/);
  assert.match(container.innerHTML, /B0BS226SYW\/ref=nosim\?tag=pokeadd-22/);
  assert.match(container.innerHTML, /B09N96XZMN\/ref=nosim\?tag=pokeadd-22/);
  assert.equal(container.innerHTML.match(/class="aff-pixel"/g)?.length, getActiveOffers('buyback').length);

  renderContextualRecommendation(container, recommendation);
  assert.doesNotMatch(container.innerHTML, /Amazon のアソシエイトとして/);
});
