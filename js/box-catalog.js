/**
 * 未開封BOXの買取相場（売却比較のプルダウン用）
 * ============================================================
 * - 運営者が毎日自動更新している「ポケカ相場インデックス」（pokeca-price-compare）の公開JSONを読み込む。
 * - 価格はすべてシュリンク付きの買取価格（複数の買取店の最高値・中央値。店舗名は匿名）。
 * - フリマの相場は持たない（公開APIがなく、他社サイトの価格の転載・自動取得は規約上できないため）。
 *   運営方針として、フリマ価格は「買取最高値の5〜15%増し」を参考価格として入れる（2026-11-28 決定）。
 *   上乗せ率はBOXごとに振り分ける。BOXのIDから決めるので、同じBOXなら何度開いても同じ率になる。
 */

/** フリマ参考価格の上乗せ率（%）の範囲 */
export const FLEA_MARKUP_MIN_PCT = 5;
export const FLEA_MARKUP_MAX_PCT = 15;

/** BOXのIDから上乗せ率（5〜15の整数%）を決める（FNV-1a ハッシュ） */
export function fleaMarkupPctFor(boxId) {
  let hash = 0x811c9dc5;
  for (const ch of String(boxId)) {
    hash ^= ch.codePointAt(0);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const span = FLEA_MARKUP_MAX_PCT - FLEA_MARKUP_MIN_PCT + 1;
  return FLEA_MARKUP_MIN_PCT + (hash % span);
}

export const MARKET_INDEX_URL =
  'https://keyanbaitian6-cell.github.io/pokeca-price-compare/market/data/market_index.json';

export const MARKET_PAGE_URL = 'https://keyanbaitian6-cell.github.io/pokeca-price-compare/market/';


function toPositiveInt(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/**
 * 公開JSONを、プルダウン用に「シリーズ（新しい順）→ BOX（発売日の新しい順）」へ整える
 * 価格のないBOX・名前のないBOXは除く
 */
export function normalizeMarketIndex(json) {
  if (!json || !Array.isArray(json.items)) {
    throw new Error('相場データの形式が想定と異なります');
  }

  const boxes = [];
  const seen = new Set();
  for (const item of json.items) {
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const buybackHigh = toPositiveInt(item.high_yen);
    if (!name || !buybackHigh) continue;
    const id = String(item.id || name);
    if (seen.has(id)) continue;
    seen.add(id);
    boxes.push({
      id,
      name,
      series: typeof item.series === 'string' && item.series.trim() ? item.series.trim() : 'その他',
      setCode: typeof item.set_code === 'string' ? item.set_code : '',
      releaseDate: isIsoDate(item.release_date) ? item.release_date : '',
      buybackHigh,
      buybackMedian: toPositiveInt(item.median_yen) || buybackHigh,
      storeCount: toPositiveInt(item.store_count),
      conditionInferred: Boolean(item.condition_inferred),
    });
  }

  // 新しい順（発売日の降順）。発売日のないBOXは最後。同じ日は弾番号順
  const byDateDesc = (a, b) => {
    if (Boolean(a) !== Boolean(b)) return a ? -1 : 1;
    return b.localeCompare(a);
  };
  boxes.sort(
    (a, b) =>
      byDateDesc(a.releaseDate, b.releaseDate) || a.setCode.localeCompare(b.setCode) || a.name.localeCompare(b.name, 'ja')
  );

  // シリーズも、そのシリーズでいちばん新しいBOXの発売日が新しい順（発売日のないシリーズは最後）
  const groupMap = new Map();
  for (const box of boxes) {
    if (!groupMap.has(box.series)) groupMap.set(box.series, { label: box.series, latestDate: box.releaseDate, boxes: [] });
    groupMap.get(box.series).boxes.push(box);
  }
  const groups = [...groupMap.values()].sort((a, b) => byDateDesc(a.latestDate, b.latestDate));

  return {
    asOf: isIsoDate(json.as_of_date) ? json.as_of_date : '',
    groups: groups.map(({ label, boxes: list }) => ({ label, boxes: list })),
    boxes,
  };
}

/** 公開JSONを取得して整える（失敗時は例外） */
export async function loadMarketIndex(fetchImpl = globalThis.fetch) {
  const res = await fetchImpl(MARKET_INDEX_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`相場データを取得できませんでした（${res.status}）`);
  const market = normalizeMarketIndex(await res.json());
  if (!market.boxes.length) throw new Error('利用できる買取相場がありません');
  return market;
}

/** '2026-11-28' → '11/28' */
export function formatMonthDay(isoDate) {
  const [, m, d] = String(isoDate).split('-');
  return `${Number(m)}/${Number(d)}`;
}

/** '2023-01-20' → '2023/01'（日付なしは空文字） */
export function formatReleaseMonth(isoDate) {
  if (!isIsoDate(isoDate)) return '';
  const [y, m] = isoDate.split('-');
  return `${y}/${m}`;
}

/** 買取最高値からフリマ参考価格を出す（markupPct% 増し、100円単位に四捨五入） */
export function estimateFleaReferencePrice(buybackPrice, markupPct) {
  const n = Number(buybackPrice);
  const pct = Number(markupPct);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(pct)) return 0;
  return Math.round((n * (100 + pct)) / 100 / 100) * 100;
}

/** 自動入力を続ける欄だけを返す。旧版の保存値は手入力と区別できないため維持する。 */
export function boxPriceUpdates(box, autoPrices) {
  const updates = {};
  if (!box) return updates;
  if (autoPrices?.buybackPrice === true) updates.buybackPrice = box.buybackHigh;
  if (autoPrices?.fleaPrice === true) {
    updates.fleaPrice = estimateFleaReferencePrice(box.buybackHigh, fleaMarkupPctFor(box.id));
  }
  return updates;
}
