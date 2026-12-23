/**
 * トレカ損益ラボ — 日次の匿名相場インデックスの読み取り専用ヘルパー
 *
 * 相場表は別リポジトリ（pokeca-price-compare）が毎日更新して公開している。ここではその公開JSONを読むだけ。
 * 匿名集計値（参考高値・中央値・掲載店数）だけを使い、店舗名や店舗別価格は扱わない。
 * 項目が欠けていても落ちないように読む。
 */

/** 相場表のページ */
export const MARKET_PAGE_URL = 'https://keyanbaitian6-cell.github.io/pokeca-price-compare/market/';
/** 相場表の公開JSON */
export const MARKET_INDEX_URL = `${MARKET_PAGE_URL}data/market_index.json`;

/** 相場ページが保有BOX数を保存しているキー（同じドメインなので、このサイトからも読める） */
export const MARKET_HOLDINGS_KEY = 'pokeca_market_holdings_v1';

/** 公開JSONを使いやすい形に整える。名前や価格のないBOXと、重複したBOXは除く */
export function normalizeMarketIndex(payload) {
  if (!payload || !Array.isArray(payload.items)) throw new Error('相場データの形式が想定と異なります');
  const seen = new Set();
  const items = [];
  for (const raw of payload.items) {
    if (!raw || !String(raw.name || '').trim() || !(Number(raw.high_yen) > 0)) continue;
    const id = String(raw.id || raw.name);
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({ ...raw, id });
  }
  if (items.length === 0) throw new Error('利用できる買取相場がありません');
  return {
    asOfDate: /^\d{4}-\d{2}-\d{2}$/.test(payload.as_of_date) ? payload.as_of_date : '',
    summary: payload.summary || {},
    highlights: payload.highlights || {},
    items,
  };
}

/** 公開JSONを取得して整える（失敗時は例外） */
export async function fetchMarketIndex(fetchImpl = globalThis.fetch) {
  const res = await fetchImpl(MARKET_INDEX_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`相場データを取得できませんでした（${res.status}）`);
  return normalizeMarketIndex(await res.json());
}

let cachedRequest = null;

/** 相場JSONを1回だけ取得する。失敗したら次の呼び出しで再試行できるようにする */
export function loadMarketIndex() {
  if (!cachedRequest) {
    cachedRequest = fetchMarketIndex().catch((err) => {
      cachedRequest = null;
      throw err;
    });
  }
  return cachedRequest;
}

/** 表記揺れ（全角半角・ひらがな・空白・「BOX」等）を除いた照合用の名前 */
export function normalizeBoxName(name) {
  const base = String(name ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/é/g, 'e')
    .replace(/[ぁ-ゖ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60))
    .replace(/[\s・×&!！?？「」『』【】()（）[\]／/,、。\-‐–—]/g, '');
  const stripped = base
    .replace(/^(ポケモンカードゲーム|ポケモンカード|強化拡張パック|拡張パック|ハイクラスパック)+(?=.)/, '')
    .replace(/^ポケモンgo/, 'pokemongo')
    .replace(/(未開封|シュリンク(有リ|有|付キ|付|アリ)?)/g, '')
    .replace(/(box|ボックス)$/, '');
  return stripped || base;
}

/** 商品名が一致する相場データを1件返す。あいまいなとき（部分一致が複数）は null */
export function findMarketItem(items, name) {
  const key = normalizeBoxName(name);
  if (!key) return null;
  return (
    items.find((item) => normalizeBoxName(item.name) === key || normalizeBoxName(item.id) === key) || null
  );
}

/** 検索語を含むBOXを返す（名前・型番）。前方一致を優先する */
export function searchMarketItems(items, query, limit = 8) {
  const key = normalizeBoxName(query);
  if (!key) return [];
  return items
    .map((item, order) => {
      const name = normalizeBoxName(item.name);
      const code = String(item.set_code || '').toLowerCase();
      let rank = -1;
      if (name === key || code === key) rank = 0;
      else if (name.startsWith(key) || code.startsWith(key)) rank = 1;
      else if (name.includes(key)) rank = 2;
      return { item, order, rank };
    })
    .filter((entry) => entry.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .slice(0, limit)
    .map((entry) => entry.item);
}

/** 状態に合った参考買取価格。シュリンク無の相場がなければ null */
export function marketPriceFor(item, condition = '') {
  if (/シュリンク(無|なし|ナシ)/.test(String(condition).normalize('NFKC'))) {
    return Number(item.no_shrink_high_yen) > 0 ? Number(item.no_shrink_high_yen) : null;
  }
  return Number(item.high_yen);
}

/** 保有リストの未開封BOXを、最新の買取参考高値に更新する */
export function applyMarketPrices(portfolioItems, marketItems) {
  let updated = 0;
  let unchanged = 0;
  const unmatched = [];
  const items = portfolioItems.map((item) => {
    if (item.category !== 'box') return item;
    const found = findMarketItem(marketItems, item.name);
    const price = found ? marketPriceFor(found, item.condition) : null;
    if (price === null) {
      unmatched.push(item.name);
      return item;
    }
    if (price === item.currentPrice && item.priceBasis === 'buyback') {
      unchanged += 1;
      return item;
    }
    updated += 1;
    return { ...item, currentPrice: price, priceBasis: 'buyback' };
  });
  return { items, updated, unchanged, unmatched };
}

/** 相場ページで入力した保有BOX数を、保有リストの形式に変換する */
export function holdingsToPortfolioItems(holdings, marketItems) {
  return Object.entries(holdings || {}).flatMap(([id, qty]) => {
    const item = marketItems.find((i) => i.id === id);
    const quantity = Math.floor(Number(qty) || 0);
    if (!item || quantity < 1) return [];
    return [
      {
        name: item.name,
        category: 'box',
        condition: 'シュリンク有',
        quantity: Math.min(9999, quantity),
        buyPrice: Number(item.msrp_yen) || 0,
        currentPrice: Number(item.high_yen),
        priceBasis: 'buyback',
        note: Number(item.msrp_yen) ? '取得単価は定価を仮入力' : '',
      },
    ];
  });
}
