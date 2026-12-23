/**
 * 未開封BOXの一覧の並べ方と、フリマの参考価格の決め方（売却比較のBOX選択用）
 * ============================================================
 * - 相場データの取得は market-data.js が受け持つ。価格はシュリンク付きの買取価格（店舗名は匿名）。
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

/** 買取最高値からフリマ参考価格を出す（markupPct% 増し、100円単位に四捨五入） */
export function estimateFleaReferencePrice(buybackPrice, markupPct) {
  const n = Number(buybackPrice);
  const pct = Number(markupPct);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(pct)) return 0;
  return Math.round((n * (100 + pct)) / 100 / 100) * 100;
}

/** そのBOXのフリマ参考価格 */
export function fleaReferenceFor(item) {
  return estimateFleaReferencePrice(item.high_yen, fleaMarkupPctFor(item.id));
}

/** 自動入力を続ける欄だけを返す。旧版の保存値は手入力と区別できないため維持する。 */
export function boxPriceUpdates(item, autoPrices) {
  const updates = {};
  if (!item) return updates;
  if (autoPrices?.buybackPrice === true) updates.buybackPrice = Number(item.high_yen);
  if (autoPrices?.fleaPrice === true) updates.fleaPrice = fleaReferenceFor(item);
  return updates;
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** 新しい日付が先。日付のないものは最後 */
function byDateDesc(a, b) {
  if (Boolean(a) !== Boolean(b)) return a ? -1 : 1;
  return b.localeCompare(a);
}

/**
 * 相場データを「シリーズ（新しい順）→ BOX（発売日の新しい順）」に並べる
 * 同じ日は弾番号順。発売日のないBOX・シリーズは最後に置く
 */
export function groupBoxesByRelease(items) {
  const dateOf = (item) => (isIsoDate(item.release_date) ? item.release_date : '');
  const sorted = [...items].sort(
    (a, b) =>
      byDateDesc(dateOf(a), dateOf(b)) ||
      String(a.set_code || '').localeCompare(String(b.set_code || '')) ||
      String(a.name).localeCompare(String(b.name), 'ja')
  );
  const groups = new Map();
  for (const item of sorted) {
    const label = String(item.series || '').trim() || 'その他';
    if (!groups.has(label)) groups.set(label, { label, latestDate: dateOf(item), items: [] });
    groups.get(label).items.push(item);
  }
  return [...groups.values()]
    .sort((a, b) => byDateDesc(a.latestDate, b.latestDate))
    .map(({ label, items: list }) => ({ label, items: list }));
}

/** '2026-11-28' → '11/28'（日付でなければ空文字） */
export function formatMonthDay(isoDate) {
  if (!isIsoDate(isoDate)) return '';
  const [, m, d] = isoDate.split('-');
  return `${Number(m)}/${Number(d)}`;
}

/** '2023-01-20' → '2023/01'（日付でなければ空文字） */
export function formatReleaseMonth(isoDate) {
  if (!isIsoDate(isoDate)) return '';
  const [y, m] = isoDate.split('-');
  return `${y}/${m}`;
}
