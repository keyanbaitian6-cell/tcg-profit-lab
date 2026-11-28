/**
 * 未開封BOXの参考相場カタログ（売却比較のプルダウン用）
 * ============================================================
 * - 並びは発売日の古い順（同日発売はパック番号順）。プルダウンもこの順で表示する。
 * - fleaPrice：フリマの取引相場（PRICE BASE「ポケカBOXの相場・値段一覧」。大手フリマの実績を参照した独自調査）
 * - buybackPrice：買取相場・シュリンク付き（トレカの地図「ポケカ未開封ボックス買取相場価格まとめ」）
 * - 相場は日々動くため、更新時は PRICE_SOURCES の asOf と各価格をまとめて書き換える。
 * - 一覧と別のページ・日付から取った値は、各BOXの fleaSource / buybackSource（asOf・url）で上書きする。
 */

export const PRICE_SOURCES = {
  flea: {
    label: 'PRICE BASE',
    asOf: '2026-11-28',
    url: 'https://price-base.com/useful/pokacabox-kaitorilist',
  },
  buyback: {
    label: 'トレカの地図',
    asOf: '2026-11-27',
    url: 'https://torecamap.co.jp/column/pokeca-box-kaitori/',
  },
};

export const BOX_SERIES = [
  { id: 'sv', label: 'スカーレット&バイオレット' },
  { id: 'mega', label: 'MEGA' },
];

export const BOX_CATALOG = [
  { id: 'sv1s', series: 'sv', name: 'スカーレットex', releaseDate: '2023-01-20', fleaPrice: 10500, buybackPrice: 12825 },
  { id: 'sv1v', series: 'sv', name: 'バイオレットex', releaseDate: '2023-01-20', fleaPrice: 9000, buybackPrice: 9250 },
  { id: 'sv1a', series: 'sv', name: 'トリプレットビート', releaseDate: '2023-03-10', fleaPrice: 16000, buybackPrice: 16950 },
  { id: 'sv2p', series: 'sv', name: 'スノーハザード', releaseDate: '2023-04-14', fleaPrice: 10000, buybackPrice: 10025 },
  { id: 'sv2d', series: 'sv', name: 'クレイバースト', releaseDate: '2023-04-14', fleaPrice: 10000, buybackPrice: 9725 },
  { id: 'sv2a', series: 'sv', name: 'ポケモンカード151', releaseDate: '2023-06-16', fleaPrice: 47000, buybackPrice: 37600 },
  { id: 'sv3', series: 'sv', name: '黒炎の支配者', releaseDate: '2023-07-28', fleaPrice: 17000, buybackPrice: 16240 },
  { id: 'sv3a', series: 'sv', name: 'レイジングサーフ', releaseDate: '2023-09-22', fleaPrice: 14000, buybackPrice: 13700 },
  { id: 'sv4k', series: 'sv', name: '古代の咆哮', releaseDate: '2023-10-27', fleaPrice: 10000, buybackPrice: 9400 },
  { id: 'sv4m', series: 'sv', name: '未来の一閃', releaseDate: '2023-10-27', fleaPrice: 9000, buybackPrice: 8680 },
  { id: 'sv4a', series: 'sv', name: 'シャイニートレジャーex', releaseDate: '2023-12-01', fleaPrice: 15000, buybackPrice: 13020 },
  { id: 'sv5k', series: 'sv', name: 'ワイルドフォース', releaseDate: '2024-01-26', fleaPrice: 10000, buybackPrice: 10180 },
  { id: 'sv5m', series: 'sv', name: 'サイバージャッジ', releaseDate: '2024-01-26', fleaPrice: 9000, buybackPrice: 9360 },
  { id: 'sv5a', series: 'sv', name: 'クリムゾンヘイズ', releaseDate: '2024-03-22', fleaPrice: 11500, buybackPrice: 10860 },
  { id: 'sv6', series: 'sv', name: '変幻の仮面', releaseDate: '2024-04-26', fleaPrice: 11000, buybackPrice: 10100 },
  { id: 'sv6a', series: 'sv', name: 'ナイトワンダラー', releaseDate: '2024-06-07', fleaPrice: 11000, buybackPrice: 10140 },
  { id: 'sv7', series: 'sv', name: 'ステラミラクル', releaseDate: '2024-07-19', fleaPrice: 10000, buybackPrice: 10625 },
  { id: 'sv7a', series: 'sv', name: '楽園ドラゴーナ', releaseDate: '2024-09-13', fleaPrice: 14000, buybackPrice: 13880 },
  { id: 'sv8', series: 'sv', name: '超電ブレイカー', releaseDate: '2024-10-18', fleaPrice: 27500, buybackPrice: 23920 },
  { id: 'sv8a', series: 'sv', name: 'テラスタルフェスex', releaseDate: '2024-12-06', fleaPrice: 18000, buybackPrice: 14140 },
  { id: 'sv9', series: 'sv', name: 'バトルパートナーズ', releaseDate: '2025-01-24', fleaPrice: 9000, buybackPrice: 8760 },
  { id: 'sv9a', series: 'sv', name: '熱風のアリーナ', releaseDate: '2025-03-14', fleaPrice: 16000, buybackPrice: 15700 },
  { id: 'sv10', series: 'sv', name: 'ロケット団の栄光', releaseDate: '2025-04-18', fleaPrice: 22500, buybackPrice: 18900 },
  { id: 'sv11b', series: 'sv', name: 'ブラックボルト', releaseDate: '2025-06-06', fleaPrice: 21000, buybackPrice: 19820 },
  { id: 'sv11w', series: 'sv', name: 'ホワイトフレア', releaseDate: '2025-06-06', fleaPrice: 21000, buybackPrice: 19400 },
  { id: 'm1l', series: 'mega', name: 'メガブレイブ', releaseDate: '2025-08-01', fleaPrice: 7600, buybackPrice: 6600 },
  { id: 'm1s', series: 'mega', name: 'メガシンフォニア', releaseDate: '2025-08-01', fleaPrice: 7400, buybackPrice: 6440 },
  { id: 'm2', series: 'mega', name: 'インフェルノX', releaseDate: '2025-09-26', fleaPrice: 16700, buybackPrice: 14300 },
  { id: 'm2a', series: 'mega', name: 'MEGAドリームex', releaseDate: '2025-11-28', fleaPrice: 11200, buybackPrice: 10360 },
  { id: 'm3', series: 'mega', name: 'ムニキスゼロ', releaseDate: '2026-01-23', fleaPrice: 8400, buybackPrice: 6920 },
  { id: 'm4', series: 'mega', name: 'ニンジャスピナー', releaseDate: '2026-03-13', fleaPrice: 7900, buybackPrice: 7360 },
  { id: 'm5', series: 'mega', name: 'アビスアイ', releaseDate: '2026-05-22', fleaPrice: 7000, buybackPrice: 6560 },
  { id: 'm6', series: 'mega', name: 'ストームエメラルダ', releaseDate: '2026-07-31', fleaPrice: 7600, buybackPrice: 6580 },
  { id: 'm6a', series: 'mega', name: '30th CELEBRATION', releaseDate: '2026-09-16', fleaPrice: 17900, buybackPrice: 15360 },
  {
    id: 'm7',
    series: 'mega',
    name: 'ハドウシーカー',
    releaseDate: '2026-11-27',
    fleaPrice: 6700,
    buybackPrice: 6475,
    // 一覧に未掲載のため個別ページの値（日付が一覧と異なる）
    fleaSource: { asOf: '2026-11-27', url: 'https://price-base.com/useful/hadouseeker-box-market' },
  },
];

export function findBoxById(id) {
  return BOX_CATALOG.find((box) => box.id === id) || null;
}

/** そのBOXの価格の出典（kind: 'flea' | 'buyback'）。BOX個別の上書きがあれば優先 */
export function getPriceSource(box, kind) {
  const base = PRICE_SOURCES[kind];
  const override = box && box[`${kind}Source`];
  return override ? { ...base, ...override } : base;
}

/** '2026-11-28' → '11/28' */
export function formatMonthDay(isoDate) {
  const [, m, d] = String(isoDate).split('-');
  return `${Number(m)}/${Number(d)}`;
}

/** '2023-01-20' → '2023/01' */
export function formatReleaseMonth(isoDate) {
  const [y, m] = String(isoDate).split('-');
  return `${y}/${m}`;
}
