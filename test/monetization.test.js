import test from 'node:test';
import assert from 'node:assert/strict';
import { AFFILIATE_OFFERS, getActiveOffers, getTrackingPixelUrl } from '../js/monetization.js';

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
