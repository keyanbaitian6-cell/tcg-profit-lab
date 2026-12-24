/**
 * トレカ損益ラボ — 収益化・広告・運営設定ファイル
 * ============================================================
 * 【収益化の始め方（APIキー・課金一切不要）】
 * 1. A8.net / もしもアフィリエイト / afb / Amazonアソシエイトに登録し、
 *    提携した案件のURLを下の AFFILIATE_OFFERS の `url` に貼り付けてください。
 * 2. `url` を設定した項目だけ自動でボタンが表示され、景品表示法（ステマ規制）対応の
 *    「PR（広告）」表記も自動で有効化されます。
 * 3. Amazonの用品リンクは AMAZON_ITEMS（何を）と AMAZON_KITS（どこに・どんな説明で）で
 *    管理します。トラッキングIDは AMAZON_TRACKING_ID の1か所だけです。
 * 4. Google AdSense 審査通過後は ADSENSE_CONFIG.enabled を true にして
 *    clientId と各 slotId を入力するだけで広告枠が表示されます。
 *
 * 詳しい手順はリポジトリ直下の MONETIZATION_GUIDE.md を参照してください。
 */

export const SITE_CONFIG = {
  siteName: 'トレカ損益ラボ',
  siteTagline: 'ポケカ・トレカ売却＆投資の無料計算ツール集',
  siteUrl: 'https://keyanbaitian6-cell.github.io/tcg-profit-lab',
  operatorName: 'トレカ損益ラボ運営',
  xHandle: '', // 例: '@your_x_handle'（設定するとフッターとシェア文に反映）
  contactUrl: '', // 例: 'https://forms.gle/xxxxx'（GoogleフォームやXプロフィールURL）
  lastUpdated: '2026-12-24',
};

export const ADSENSE_CONFIG = {
  enabled: false, // 審査通過後に true へ変更
  clientId: '', // 例: 'ca-pub-1234567890123456'
  slots: {
    topBanner: '',
    midContent: '',
    bottomBanner: '',
  },
};

/** Amazonアソシエイトのトラッキング ID。空にすると、Amazonのリンクはすべて消える */
export const AMAZON_TRACKING_ID = 'pokeadd-22';

/** 商品ページへのリンク */
const amazonProduct = (asin) => `https://www.amazon.co.jp/dp/${asin}/ref=nosim?tag=${AMAZON_TRACKING_ID}`;
/** 検索結果へのリンク。商品の入れ替わりや在庫切れがあっても、リンク切れにならない */
const amazonSearch = (keyword) => `https://www.amazon.co.jp/s?k=${encodeURIComponent(keyword)}&tag=${AMAZON_TRACKING_ID}`;

/**
 * Amazonで買える用品
 * - 価格・レビュー・星の数は載せない（変わりやすく、規約でも制限があるため）
 * - 使っていない商品を、使ったように書かない
 * - icon は assets/kit-icons.svg の id
 */
export const AMAZON_ITEMS = {
  boxCase: { name: '未開封BOX用ケース', icon: 'box', url: amazonProduct('B0BS226SYW') }, // RIMINA レギュラーBOX用
  boxCaseHalf: { name: '小さいBOX用のケース', icon: 'box', url: amazonSearch('RIMINA ポケカ BOXローダー ハーフサイズ') },
  magnetLoader: { name: 'マグネットローダー', icon: 'magnet', url: amazonProduct('B09N96XZMN') }, // EOMMOE 35pt
  bubbleWrap: { name: '緩衝材（プチプチ）', icon: 'bubble', url: amazonSearch('プチプチ 緩衝材 ロール 幅30cm') },
  carton: { name: '段ボール箱', icon: 'carton', url: amazonSearch('段ボール 60サイズ 宅配用 10枚') },
  softSleeve: { name: '透明ソフトスリーブ', icon: 'sleeve', url: amazonSearch('Ultra PRO ソフトスリーブ トレカ 透明 100枚') },
  topLoader: { name: 'トップローダー', icon: 'toploader', url: amazonSearch('トップローダー トレカ 35pt 硬質ケース') },
  oppBag: { name: 'テープ付きOPP袋', icon: 'bag', url: amazonSearch('OPP袋 テープ付き トレカ') },
  cardSaver: { name: 'カードセイバー1', icon: 'holder', url: amazonSearch('カードセイバー1 PSA 50枚') },
  slabSleeve: { name: '鑑定ケース用スリーブ', icon: 'slab', url: amazonSearch('PSA 鑑定ケース用 スリーブ') },
  slabStorage: { name: '鑑定品の収納ケース', icon: 'case', url: amazonSearch('PSA 収納 アタッシュケース 3列 105枚') },
  dryBox: { name: 'トレカドライボックス', icon: 'dry', url: amazonSearch('ナカバヤシ トレカドライボックス 27L TKB-27L') },
};

/**
 * 用品をどこに、どんな説明で出すか
 * - HTMLに <ul class="kit-list" data-kit="名前" hidden></ul> を置くと、その場所に並ぶ
 * - ship〜 と store〜 は、計算結果や保有リストに合わせて js/page-*.js が選ぶ
 */
export const AMAZON_KITS = {
  // 売却比較：計算結果の下（売るものの種類ごと）
  shipBox: [
    { item: 'bubbleWrap', note: '送るときに、角とシュリンクを守る' },
    { item: 'boxCase', note: '売るまでの保管に。拡張パックなどのBOX用' },
  ],
  shipSingle: [
    { item: 'topLoader', note: 'スリーブごと入れて、折れを防ぐ' },
    { item: 'oppBag', note: '水ぬれと、ケースからの飛び出しを防ぐ' },
    { item: 'magnetLoader', note: '高額なカードの保管に。35ptの厚さまで' },
  ],
  shipPsa: [
    { item: 'slabSleeve', note: '鑑定ケースのすり傷を防ぐ' },
    { item: 'bubbleWrap', note: '割れを防ぐ。ネコポスは厚さ3cmまで' },
  ],
  shipBulk: [
    { item: 'carton', note: '縦・横・高さの合計60cmまでが60サイズ' },
    { item: 'bubbleWrap', note: '箱の中でBOXが動かないように、すき間を埋める' },
  ],

  // トップ：発送と保管に使うもの
  homeSupplies: [
    { item: 'bubbleWrap', note: '角とシュリンクを守る' },
    { item: 'topLoader', note: 'カードの折れを防ぐ' },
    { item: 'boxCase', note: '売るまでBOXを守る' },
    { item: 'dryBox', note: '湿度計つきの保管箱' },
  ],

  // 売却比較：梱包のしかた
  packBox: [
    { item: 'bubbleWrap', note: '薄めだと専用箱に収まりやすい' },
    { item: 'carton', note: '2箱以上をまとめて送るとき' },
  ],
  packSingle: [
    { item: 'softSleeve', note: '1枚ずつ入れる' },
    { item: 'topLoader', note: 'スリーブごと入る35ptが目安' },
    { item: 'oppBag', note: 'トップローダーが入る大きさを選ぶ' },
  ],
  packPsa: [
    { item: 'slabSleeve', note: '鑑定会社に合う大きさを選ぶ' },
    { item: 'bubbleWrap', note: '角が割れやすいので、端まで包む' },
  ],

  // PSA：提出の準備（結果の下と記事）、戻ってきたあとの保管
  psaSubmit: [
    { item: 'softSleeve', note: '両面透明・一重・縦入れのものを使う' },
    { item: 'cardSaver', note: 'スリーブごと入れて提出する、半硬質のホルダー' },
  ],
  psaPacking: [
    { item: 'softSleeve', note: '両面透明・一重・縦入れのものを使う' },
    { item: 'cardSaver', note: 'スリーブごと入れる、半硬質のホルダー' },
    { item: 'bubbleWrap', note: '厚紙ではさんだカードを包み、箱のすき間を埋める' },
  ],
  psaReturned: [
    { item: 'slabSleeve', note: '鑑定ケースのすり傷を防ぐ' },
    { item: 'slabStorage', note: '枚数が増えたら、立ててまとめて保管' },
  ],

  // オリパ：当たったカードの保護（結果の下と記事）
  oripaHit: [{ item: 'magnetLoader', note: '売るか鑑定に出すかを決めるまでの保管に' }],
  oripaProtect: [
    { item: 'softSleeve', note: '引いたらすぐに入れる' },
    { item: 'magnetLoader', note: '高額なカードの保管に。35ptの厚さまで' },
  ],

  // BOX管理：保有リストの下（種類ごと）と記事
  storeBox: [{ item: 'boxCase', note: '角とシュリンクを守る。拡張パックなどのBOX用' }],
  storePsa: [{ item: 'slabStorage', note: '鑑定品を立ててまとめて保管' }],
  storeSingle: [{ item: 'magnetLoader', note: '高額なカードの保管に。35ptの厚さまで' }],
  storeAll: [{ item: 'dryBox', note: '湿度計と、くり返し使える乾燥剤つき' }],
  storage: [
    { item: 'boxCase', note: '拡張パックなどの大きいBOX用。内寸139×144×40mm' },
    { item: 'boxCaseHalf', note: 'ハイクラスパックなどの小さいBOX用。買う前に実物を測る' },
    { item: 'dryBox', note: '湿度計と、くり返し使える乾燥剤つき。内寸250×410×235mm' },
    { item: 'slabStorage', note: '鑑定品を立ててまとめて保管' },
  ],
};

/** AMAZON_KITS の名前から、表示に使う用品の一覧を作る */
export function getAmazonKit(name) {
  if (!AMAZON_TRACKING_ID) return [];
  return (AMAZON_KITS[name] || []).map(({ item, note }) => ({ ...AMAZON_ITEMS[item], note }));
}

/** 選んだBOXの、Amazonでの出品価格を確かめるリンク */
export function getAmazonBoxPrice(boxName) {
  const name = String(boxName || '').trim();
  if (!AMAZON_TRACKING_ID || !name) return null;
  const prefix = /ポケモンカード|カードゲーム/.test(name) ? '' : 'ポケモンカードゲーム ';
  const suffix = /BOX|ボックス/.test(name) ? '' : ' BOX';
  return {
    name: `${name}の出品価格`,
    icon: 'tag',
    note: '売値の参考に。売れた価格ではありません',
    url: amazonSearch(`${prefix}${name}${suffix}`),
  };
}

/**
 * 文脈連動アフィリエイト案件設定（A8.net など）
 * ユーザーの計算結果（「買取店が得」「鑑定は見送り」等）に応じて、合うカテゴリのカードを自動表示します。
 *
 * url が空文字（''）の間はアフィリエイトリンクを出さず、クリーンな実用ガイドのみ表示します。
 * accepts に種類（box / single / psa / bulk）を書くと、その種類を売るときだけ表示します。
 *
 * 【A8.net の広告コードの貼り方】
 * 広告コード <a href="https://px.a8.net/svt/ejp?a8mat=XXXX" ...>…</a><img ... src="https://www??.a8.net/0.gif?a8mat=XXXX">
 *   - <a> の href の値      → url
 *   - <img> の src の値     → pixelUrl（計測用 1x1 画像。リンクと一緒に自動で出力されます）
 */
export const AFFILIATE_OFFERS = {
  buyback: [
    {
      title: 'もえたく！の宅配買取',
      badge: '1点からOK',
      description: '未開封BOX（シュリンク付き）・シングル・鑑定品を1点から送れます。送料・査定料・返送料は無料です（「自動承認」を選ぶと、査定額を見てから断れません）。',
      accepts: ['box', 'single', 'psa', 'bulk'], // 2026年12月確認：シュリンク付きの未開封BOXと鑑定品も対象
      ctaText: 'もえたく！の買取を見る',
      url: 'https://px.a8.net/svt/ejp?a8mat=4BGVYB+7EQ9C2+1SOW+2HFQHU',
      pixelUrl: 'https://www12.a8.net/0.gif?a8mat=4BGVYB+7EQ9C2+1SOW+2HFQHU',
      provider: 'A8.net（もえたく！）',
    },
    {
      title: 'ふるいちのトレカ宅配買取',
      badge: 'スリーブのままOK',
      description: 'シングルカードを、スリーブやファイルに入れたまま送れます。査定の合計が3,000円未満だと1,000円引かれ、断ったときの返送料は自己負担です。',
      accepts: ['single'], // 2026年12月確認：新品未開封品と、PSA・BGSなどの鑑定品は対象外
      ctaText: 'ふるいち トレカ買取を見る',
      url: 'https://px.a8.net/svt/ejp?a8mat=4BGVYB+7E4TQA+5W1M+BWVTE',
      pixelUrl: 'https://www18.a8.net/0.gif?a8mat=4BGVYB+7E4TQA+5W1M+BWVTE',
      provider: 'A8.net（ふるいち トレカ買取）',
    },
  ],

  psa: [
    {
      title: 'PSA鑑定代行・梱包サポートサービス',
      badge: '初心者でも安心',
      description: '英語での申請手続きや保険手配が不安な場合は、国内の鑑定代行サービスを比較検討するのも一手です。',
      ctaText: '鑑定代行プランを確認する',
      url: '', // ← 鑑定代行 / トレカ系ASPリンク
      provider: 'ASP案件枠',
    },
  ],

  oripa: [
    {
      title: '還元率・総口数が明記されたオンラインオリパを比較',
      badge: '透明性重視',
      description: 'オリパを引くなら「総口数・残り口数・最低保証」が明示されている大手サイトを選ぶのが鉄則です。',
      ctaText: '大手オンラインオリパを見る',
      url: '', // ← オンラインオリパ系高単価ASPリンク（DOPA / Clove / 日本トレカセンター等）
      provider: '高単価ASP案件枠',
    },
  ],
};

/**
 * 設定済みの有効なアフィリエイト案件が存在するか判定（ステマ規制のPR表記自動制御に使用）
 */
export function hasActiveAffiliateLinks() {
  return Boolean(AMAZON_TRACKING_ID) || Object.keys(AFFILIATE_OFFERS).some((category) => getActiveOffers(category).length > 0);
}

/**
 * 指定カテゴリの有効な案件を取得
 * itemType を渡すと、その種類を買い取っている案件だけに絞る（買い取らない店へ案内しないため）
 */
export function getActiveOffers(category, itemType = '') {
  const list = AFFILIATE_OFFERS[category] || [];
  return list.filter(
    (offer) =>
      typeof offer.url === 'string' &&
      offer.url.trim().startsWith('http') &&
      (!itemType || !offer.accepts || offer.accepts.includes(itemType))
  );
}

/**
 * 計測用 1x1 画像（A8.net の <img src="https://www??.a8.net/0.gif?a8mat=..."> 等）の URL を返す
 * https のみ許可。未設定・不正な値は空文字（画像タグを出さない）
 */
export function getTrackingPixelUrl(offer) {
  const raw = offer && typeof offer.pixelUrl === 'string' ? offer.pixelUrl.trim() : '';
  return raw.startsWith('https://') ? raw : '';
}
