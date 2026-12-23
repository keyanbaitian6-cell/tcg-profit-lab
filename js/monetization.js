/**
 * トレカ損益ラボ — 収益化・広告・運営設定ファイル
 * ============================================================
 * 【収益化の始め方（APIキー・課金一切不要）】
 * 1. A8.net / もしもアフィリエイト / afb / Amazonアソシエイトに登録し、
 *    提携した案件のURLを下の AFFILIATE_OFFERS の `url` に貼り付けてください。
 * 2. `url` を設定した項目だけ自動でボタンが表示され、景品表示法（ステマ規制）対応の
 *    「PR（広告）」表記も自動で有効化されます。
 * 3. Google AdSense 審査通過後は ADSENSE_CONFIG.enabled を true にして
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
  lastUpdated: '2026-12-23',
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

const AMAZON_TRACKING_ID = 'pokeadd-22';

/**
 * 文脈連動アフィリエイト案件設定
 * ユーザーの計算結果（「買取店が得」「フリマが得」「PSA提出が得」等）に応じて
 * 最も成約率の高いカテゴリのカードを自動表示します。
 *
 * url が空文字（''）の間はアフィリエイトリンクを出さず、クリーンな実用ガイドのみ表示します。
 *
 * 【A8.net の広告コードの貼り方】
 * 広告コード <a href="https://px.a8.net/svt/ejp?a8mat=XXXX" ...>…</a><img ... src="https://www??.a8.net/0.gif?a8mat=XXXX">
 *   - <a> の href の値      → url
 *   - <img> の src の値     → pixelUrl（計測用 1x1 画像。リンクと一緒に自動で出力されます）
 */
export const AFFILIATE_OFFERS = {
  buyback: [
    {
      title: 'ポケカ1点からネットで売れる宅配買取（もえたく！）',
      badge: '1点から買取OK',
      description: 'フリマの出品・値下げ交渉・発送の手間なし。ポケモンカードを1点からでも、自宅から送るだけで買取に出せます。',
      ctaText: 'もえたく！の買取を見る',
      url: 'https://px.a8.net/svt/ejp?a8mat=4BGVYB+7EQ9C2+1SOW+2HFQHU',
      pixelUrl: 'https://www12.a8.net/0.gif?a8mat=4BGVYB+7EQ9C2+1SOW+2HFQHU',
      provider: 'A8.net（もえたく！）',
    },
    {
      title: 'スリーブのまま送れるトレカ宅配買取（ふるいち）',
      badge: 'スリーブのままOK',
      description: 'カードをスリーブから出さずに箱詰めして送るだけ。古本市場を運営する上場企業（株式会社テイツー）のトレカ宅配買取です。',
      ctaText: 'ふるいち トレカ買取を見る',
      url: 'https://px.a8.net/svt/ejp?a8mat=4BGVYB+7E4TQA+5W1M+BWVTE',
      pixelUrl: 'https://www18.a8.net/0.gif?a8mat=4BGVYB+7E4TQA+5W1M+BWVTE',
      provider: 'A8.net（ふるいち トレカ買取）',
    },
  ],

  supplies: [
    {
      title: '未開封BOX用セミハードローダー',
      badge: 'レギュラーBOX用',
      description: 'RIMINAのBOX保管ケース。お持ちのBOXが対応サイズに収まるか、購入前にご確認ください。',
      ctaText: 'AmazonでBOXケースを見る',
      url: `https://www.amazon.co.jp/dp/B0BS226SYW/ref=nosim?tag=${AMAZON_TRACKING_ID}`,
      provider: 'Amazonアソシエイト',
    },
    {
      title: 'シングルカード用マグネットローダー',
      badge: '35pt',
      description: 'EOMMOEのカード保管ケース。お持ちのカードやスリーブが対応サイズに収まるか、購入前にご確認ください。',
      ctaText: 'Amazonでカードケースを見る',
      url: `https://www.amazon.co.jp/dp/B09N96XZMN/ref=nosim?tag=${AMAZON_TRACKING_ID}`,
      provider: 'Amazonアソシエイト',
    },
  ],

  psa: [
    {
      title: 'PSA提出の必須アイテム（カードセーバー1＋スリーブ）',
      badge: '提出規格対応',
      description: 'PSAへの提出で使う、セミリジッドホルダー（カードセーバー1）と透明スリーブ。まとめて買うと、1枚あたりの費用を抑えられます。',
      ctaText: 'PSA提出用サプライを見る',
      url: '', // ← Amazonアソシエイト等のリンク
      provider: 'Amazonアソシエイト等',
    },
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
    {
      title: '引き当てた高額カードをすぐ現金化したい場合',
      badge: '出口戦略',
      description: '当たったカードは、買取とフリマの手取りを比べてから売ると、売り急ぎの損を避けられます。',
      ctaText: 'ふるいち トレカ買取を見る',
      url: 'https://px.a8.net/svt/ejp?a8mat=4BGVYB+7E4TQA+5W1M+BWVTE',
      pixelUrl: 'https://www18.a8.net/0.gif?a8mat=4BGVYB+7E4TQA+5W1M+BWVTE',
      provider: 'A8.net（ふるいち トレカ買取）',
    },
  ],
};

/**
 * 設定済みの有効なアフィリエイト案件が存在するか判定（ステマ規制のPR表記自動制御に使用）
 */
export function hasActiveAffiliateLinks() {
  return Object.values(AFFILIATE_OFFERS).some((list) =>
    list.some((offer) => typeof offer.url === 'string' && offer.url.trim().startsWith('http'))
  );
}

/**
 * 指定カテゴリの有効な案件を取得
 */
export function getActiveOffers(category) {
  const list = AFFILIATE_OFFERS[category] || [];
  return list.filter((offer) => typeof offer.url === 'string' && offer.url.trim().startsWith('http'));
}

/**
 * 計測用 1x1 画像（A8.net の <img src="https://www??.a8.net/0.gif?a8mat=..."> 等）の URL を返す
 * https のみ許可。未設定・不正な値は空文字（画像タグを出さない）
 */
export function getTrackingPixelUrl(offer) {
  const raw = offer && typeof offer.pixelUrl === 'string' ? offer.pixelUrl.trim() : '';
  return raw.startsWith('https://') ? raw : '';
}
