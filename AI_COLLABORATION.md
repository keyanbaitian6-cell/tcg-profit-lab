# トレカ損益ラボの共同作業記録

Gemini・Codex・Claudeが、担当範囲、作業結果、次に必要な対応を共有するための記録です。収益化の設定手順は [MONETIZATION_GUIDE.md](MONETIZATION_GUIDE.md) を参照してください。

## 作業の進め方

1. 着手前にこのファイルと `git status --short --branch` を確認する。対象は [`keyanbaitian6-cell/tcg-profit-lab`](https://github.com/keyanbaitian6-cell/tcg-profit-lab) の `main`。元リポジトリの `pokeca-price-compare` と他の担当者の未コミット変更には触れない。
2. 並行して作業する場合は、担当する項目と変更予定のファイルを「進行中の作業」に記録する。作業範囲が重なる場合は、分担を決めてから編集する。別の作業ツリーやクラウド環境を使う場合は、ブランチまたは基準コミットも記録する。
3. 作業後は「作業報告」に追記し、担当欄を更新する。実装、テスト、公開は実際に確認できた結果を書く。ローカルやクラウド内だけの結果はその旨を明記する。文書の更新が競合した場合は、双方の報告を残す。

## プロジェクト共通の条件

- 静的サイトとVanilla CSSを維持する。有料サーバー、課金API、外部CSSフレームワーク、楽天ROOMは使わない。
- `google7b60526f8262914d.html` を削除しない。PR表記の自動制御と [`privacy.html`](privacy.html) のプライバシーポリシー・免責事項を維持する。
- コード変更後は `npm test` を実行する。画面に影響する場合はブラウザで操作し、390px幅でページ全体に横はみ出しがないことも確認する。
- `main` へのpushは対象ファイルによってGitHub Pagesへの自動デプロイを起動する。公開を伴う作業では利用者の指示を確認し、報告にコミットと実際の公開確認結果を記録する。 [公開ワークフロー](.github/workflows/deploy-pages.yml)
- 作業報告と引き継ぎは日本語で書く。確認できた事実、未確認事項、提案を区別し、根拠となるファイル・コミット・公式資料へのリンクを添える。ログイン情報、トークン、実データはこのファイルに記載しない。

## 進行中の作業

| 着手日（日本時間） | 担当 | 作業と対象ファイル | ブランチまたは基準コミット | 状態 |
| --- | --- | --- | --- | --- |
| | | | | |

## 引き継ぎ事項

- A8.netの宅配買取案件と計測用1×1画像の出力はコミット `80ce6c4` に反映済み。デプロイ（Actions run 46140879799）は成功し、公開版の `js/monetization.js` に広告の設定値が入っていることを確認済み。広告の表示は、ローカルで390px幅で確認した。2026-11-28 に利用者が公開版から1回クリックした。A8のレポートにクリックが記録されたかは未確認なので、翌日以降に確かめる。 [対象コミット](https://github.com/keyanbaitian6-cell/tcg-profit-lab/commit/80ce6c40705c540e4aeacded77c683ffb08ae9ec)
- 問い合わせ用の `contactUrl` とXアカウントの `xHandle` は空欄。AdSenseは無効。設定値の提供や審査の進捗に応じて対応する。 [収益化設定](js/monetization.js)

## 作業報告

### 2026-12-23｜Claude｜計算ツールを本リポジトリに一本化

- 状態：完了・公開済み。利用者の承認を得て、12/23 に `main` へ反映した（`d891043`）。基準は `72520c3`。デプロイ（[Actions run 51346761139](https://github.com/keyanbaitian6-cell/tcg-profit-lab/actions/runs/51346761139)）は成功。続けて `pokeca-price-compare` の転送（`e9e6832`、[run 51347085016](https://github.com/keyanbaitian6-cell/pokeca-price-compare/actions/runs/51347085016)）も公開した。一本化の方針と、下の移植をしてから転送に切り替える順番は、利用者が承認済み。
- 経緯：同じ計算ツールが `pokeca-price-compare` の `site/` でも公開されていて、そちらは12/23に計算・画面・SEOが全面的に改修された（[`3289d6f`](https://github.com/keyanbaitian6-cell/pokeca-price-compare/commit/3289d6f0d071c81527e7f9928d98a0219aae3e67)）。広告リンクと Search Console の確認ファイルがある本リポジトリを本サイトとし、改修の内容をこちらへ移した。
- 移したもの：計算エンジンと料率、全ページの画面、[運営者情報](about.html)、共有用の画像、試験。
- 本リポジトリから残したもの：
  - A8.netの2案件と計測画像、Amazonの2商品と表示文、リンクの `rel`、買取店が有利なときに保管用品も出す動き。 [js/monetization.js](js/monetization.js) · [js/common.js](js/common.js)
  - BOXを発売日の新しい順に選べること、フリマ参考価格（買取最高値の5〜15%増し）、再訪時の自動更新と手入力の保護、相場の更新日の表示。選択欄は、改修版の検索欄と1つにまとめた。 [js/page-sell-compare.js](js/page-sell-compare.js) · [js/box-catalog.js](js/box-catalog.js)
- 変えたこと：
  - 参考価格で判定しているときは、結果に「フリマは参考価格」と出す。
  - 相場JSONの読み込みを [js/market-data.js](js/market-data.js) の1か所にまとめた。相場表は引き続き `pokeca-price-compare` にある。
  - お問い合わせ先は、`contactUrl` が空の間は本リポジトリの Issues になる。
  - `404.html` は絶対パスなので、`npm run update-url` で一緒に書き換わるようにした。
- 確認したこと（ローカルのみ）：
  - `npm test` は84件すべて成功。
  - `npm run test:e2e`（Playwright。CIには入れていない）は53件すべて成功。全ページを320〜1280pxの5つの幅で開き、横はみ出しとエラーがないことも見ている。相場データは見本（[test/fixtures/market_index.json](test/fixtures/market_index.json)）を使う。
- 未確認事項・引き継ぎ：
  - PSAのバリュー料金は、改修版に合わせて4,980円（12/2改定）になった。PSA公式の案内での確認はまだできていない。
  - 公開版は 12/23 にスマホ幅で開いて確認した。相場の読み込み（136BOX）、旧URL 7ページからの移動、BOX選択時の金額、広告リンクの表示は正常。BOX管理の保存内容が残っていることは、利用者が自分のスマホで確認した。広告のリンク先は開いていない。

### 2026-12-18｜Codex｜再訪時にBOXの自動入力額と手取りを更新

- 基準は `main` の `34665fc`。[相場取得](https://github.com/keyanbaitian6-cell/pokeca-price-compare/actions/runs/50279056784)と[配信](https://github.com/keyanbaitian6-cell/pokeca-price-compare/actions/runs/50279569534)は成功。公開版で、前日の自動入力額が残り、更新日と計算に使う金額が一致しない現象を再現した。
- [売却比較](js/page-sell-compare.js)と[相場の読み込み](js/box-catalog.js)を修正。自動入力の欄だけ再訪時に更新し、手入力・増減ボタンで変更した金額と入力元を判別できない旧版の保存額は保護する。各欄のボタンで自動更新を再開できる。相場が一時的に欠落した場合も選択を維持する。
- [回帰試験](test/box-catalog.test.js)を追加し、ローカルの単体テストは21件すべて成功。Chromeの390px幅でトップと売却比較の実データ表示、日付変更、旧版からの復元、読み込み中の編集、通信失敗と復旧、資産管理からの引き継ぎ、横はみ出しがないことを確認。公開結果は[公開履歴](https://github.com/keyanbaitian6-cell/tcg-profit-lab/actions/workflows/deploy-pages.yml)を参照。

### 2026-12-05｜Codex｜BOX買取相場の更新日表示を反映

- 基準は `main` の `425a8de`。クラウドCodexで作成した差分を取り込み、トップと売却比較の右上・ページ末尾に買取価格と同じJSONの基準日を表示した。手数料表の確認月は維持した。 [トップ](index.html) · [売却比較](sell-compare.html) · [相場の読み込み](js/page-sell-compare.js)
- `npm test` は18件すべて通過。12月4日分の公開データを使った390px幅のChrome確認で、両ページの更新日と選択したBOXの価格・注記、横はみ出しがないこと、取得失敗時に価格を手入力できることを確認した。 [公開データ](https://keyanbaitian6-cell.github.io/pokeca-price-compare/market/data/market_index.json) · [公開ワークフローの実行履歴](https://github.com/keyanbaitian6-cell/tcg-profit-lab/actions/workflows/deploy-pages.yml)

### 2026-11-30｜Codex｜Amazonアソシエイトの保管用品バナー

- 基準は `main` の `7ede224`。既存の保管用品記事と同じ `pokeadd-22` を使用し、未開封BOX用とシングルカード用のケースを追加した。掲載先はトップと売却比較の結果欄、資産管理のおすすめ欄。売却比較では買取店が有利な場合にも表示する。 [収益化設定](js/monetization.js) · [売却比較](js/page-sell-compare.js) · [資産管理](js/page-portfolio.js)
- おすすめ欄のPR表記を利用し、Amazonアソシエイトの開示文をリンクの直前とプライバシーポリシーに追加した。 [共通レンダラー](js/common.js) · [プライバシーポリシー](privacy.html) · [Amazon公式の開示要件](https://affiliate.amazon.co.jp/help/node/topic/GPXFHVYZMTGPUMPE)
- `npm test` は18件すべて成功。ヘッドレスChromeの390px幅でトップ・売却比較・資産管理・プライバシーポリシー・オリパに横はみ出しがないことを確認した。売却比較ではフリマと買取店の両方の判定でAmazonのリンクとPR表記が出ること、買取店が有利な場合にはA8.netの計測画像も出ることを確認した。
- 利用者が提示したAmazonアソシエイトの登録一覧で本サイトのURLを確認した。公開の実行結果はGitHub Actionsを参照。Amazon側のクリック・成果計測は未確認。 [公開ワークフローの実行履歴](https://github.com/keyanbaitian6-cell/tcg-profit-lab/actions/workflows/deploy-pages.yml) · [Amazon公式のサイト登録要件](https://affiliate.amazon.co.jp/help/node/topic/G9KDEPG2WF47VQ4)

### 2026-11-28｜Codex｜共同作業記録の作成

- 基準はローカルで確認した `main` の `80ce6c4`。
- このファイルに着手手順、担当欄、引き継ぎ事項、報告のひな形を追加した。
- テスト、ビルド、デプロイの各コマンド・設定を確認し、この文書が処理の対象外であることを確認した。テストとビルドは省略した。 [実行コマンド](package.json) · [公開ワークフロー](.github/workflows/deploy-pages.yml)

### 2026-11-28｜Claude｜A8.net広告の組み込みとX告知ポスト案

- 状態：完了。基準は `main` の `8f9d21f`、成果はコミット `80ce6c4`。
- 変更内容：
  - 文脈連動のPRカードで、A8の計測用1×1画像（`pixelUrl`）をリンクと一緒に出力するようにした（`display:none` は使っていない）。リンクの `rel` は `sponsored nofollow noopener`。 [js/common.js](js/common.js) · [css/style.css](css/style.css)
  - 「買取」枠に もえたく！ と ふるいち トレカ買取、オリパの「現金化」枠に ふるいち を設定した。もえたく！の「買取20%UP」は期間限定のキャンペーンなので、紹介文には入れていない。 [js/monetization.js](js/monetization.js)
  - `pixelUrl` の判定（httpsのみ許可）の試験を追加し、`npm test` の対象に含めた。 [test/monetization.test.js](test/monetization.test.js) · [package.json](package.json)
  - A8のコードの貼り方を [MONETIZATION_GUIDE.md](MONETIZATION_GUIDE.md) に追記した。
- 確認したこと：
  - `npm test` は 11/11 で通過。
  - ローカルの `sell-compare.html` と `oripa.html` で、リンク・計測画像・PR表記の出力を確認した。390px幅で横はみ出しはなく、コンソールのエラーもなかった。
  - GitHub Pages へのデプロイは成功し、公開版に反映されていることを確認した。
- X告知ポスト案を3つ作成し、利用者に渡した（売却比較・PSA・オリパのページへ1つずつ誘導）。いずれも文字数制限の280以内。ファイルには保存しておらず、投稿もしていない。
- 未確認事項・引き継ぎ：
  - A8のレポートで、クリックと成果が計測されているかを確かめる。
  - `contactUrl` と `xHandle` は空欄のまま。利用者から値を受け取ったら設定する。
  - デプロイ時に、Actions の Node.js 20 が非推奨という警告が出ている（動作には影響なし）。

### 2026-11-28｜Claude｜売却比較のBOX選択プルダウン

- 状態：完了・公開済み。基準は `main` の `d140632`。
  - 実装はコミット `9425072` で、デプロイは成功した。
  - そのあと、ハドウシーカーのフリマ相場の出典日付を、個別ページの 11/27 に直した。これは後続のコミットに入っている。
  - 公開版の `sell-compare.html` でプルダウンが動き、価格が自動で入ることを確かめた。
- 変更内容：
  - 「未開封BOX」を選んだときだけ「売りたいBOX」のプルダウンを出す。並びは発売日の古い順で、スカーレット&バイオレットとMEGAの全35種。選ぶとフリマ価格・買取額・商品名メモに参考相場が入り、出典と日付が下に出る。選んだBOXは localStorage に保存する。 [js/page-sell-compare.js](js/page-sell-compare.js) · [index.html](index.html) · [sell-compare.html](sell-compare.html) · [css/style.css](css/style.css)
  - 相場データを [js/box-catalog.js](js/box-catalog.js) に分けた。出典は次の2つ。
    - フリマ相場：[PRICE BASE](https://price-base.com/useful/pokacabox-kaitorilist)、11/28時点。ハドウシーカーだけは一覧になかったため、[個別ページ](https://price-base.com/useful/hadouseeker-box-market)の11/27の値を使った。
    - 買取相場（シュリンク付き）：[トレカの地図](https://torecamap.co.jp/column/pokeca-box-kaitori/)、11/27時点。
  - 発売日は [カードラッシュメディア](https://cardrush.media/pokemon/packs) の一覧で確かめた。ハドウシーカーは [公式サイト](https://www.pokemon-card.com/ex/m7/) で 2026-11-27 と確かめた（一覧サイトは 11/25 で食い違っていた）。古代の咆哮は一覧になかったため、未来の一閃と同じ 2023-10-27 にした。
  - 発売順・項目の妥当性を見る試験を追加した。 [test/box-catalog.test.js](test/box-catalog.test.js)
- 確認したこと：
  - `npm test` は 14/14 で通過。
  - ローカルの `sell-compare.html` と `index.html` を390px幅で確認した。プルダウンの選択、価格の自動入力、判定の更新、再読込後の復元、ほかのタブでは隠れることを確かめた。横はみ出しもコンソールのエラーもなかった。
- 未確認事項・引き継ぎ：
  - 相場は自動では更新されない。`js/box-catalog.js` の価格と `PRICE_SOURCES.asOf` を手で書き換える必要がある。一覧とは別のページや日付から取った値は、BOXごとの `fleaSource` / `buybackSource` に書く（今はハドウシーカーだけ）。
  - 7種（スカーレットex、バイオレットex、トリプレットビート、スノーハザード、ワイルドフォース、サイバージャッジ、ステラミラクル）は、出典の数字のままだとフリマ相場が買取相場を下回る。
  - ブラックボルトDX・ホワイトフレアDX は発売日を確かめられなかったので入れていない。スカーレット&バイオレットより前のBOXも未対応。

### 2026-11-28｜Claude｜BOXの買取相場を運営者の価格表から毎日反映

- 状態：完了・公開済み。基準は `main` の `803a2d8`、成果はコミット `36d74e4`。
  - デプロイ（Actions run 46145336454）は成功した。
  - 公開版の `sell-compare.html` で次の3点を確かめた。
    - 137種の一覧を読み込めている。
    - メガブレイブを選ぶと、買取 7,000円・フリマ 8,500円が入る。
    - ページにPRICE BASEのデータが残っていない。
- 変更内容：
  - プルダウンのBOX一覧と買取額を、運営者が毎日自動更新している相場表の公開JSONから読むようにした。これで手作業の更新はいらなくなる。 [js/box-catalog.js](js/box-catalog.js)
    - JSONの場所は `pokeca-price-compare/market/data/market_index.json`。同じ github.io ドメインで、CORS は `*`。
    - 収録は全137種、7シリーズ。シリーズは最初の発売日順に、BOXは発売日の古い順に並べる。
  - 買取額には、シュリンク付きの最高値を入れる。下の注記に中央値・店舗数・取得日を出す。状態を推定した店舗が含まれるBOXでは、その旨も出す。 [js/page-sell-compare.js](js/page-sell-compare.js)
  - フリマ価格には、今の手数料・送料の設定で「買取最高値と手取りが同じになる価格」（損益分岐）を100円単位で切り上げて入れる。
  - 他社サイトから写した相場（PRICE BASEのフリマ相場、トレカの地図の買取相場）は、コードと画面からすべて削除した。
    - [PRICE BASEの利用規約](https://price-base.com/useful/service-terms) 第4条第4項が、承諾のない複製・転載を禁じているため。
  - 試験は、JSONの整形・並び順・取得失敗時の扱いを見る形に書き直した。 [test/box-catalog.test.js](test/box-catalog.test.js)
- フリマ相場の自動取得を調べた結果：無料で、規約に沿って使える手段は見つからなかった。
  - メルカリ：公開APIがない。
  - ヤフオク：Web API は2018〜2020年に段階的に提供が終わった（Yahoo!デベロッパーネットワークの変更履歴の見出しによる）。
  - PRICE BASE：上の第4条第4項により、自動取得して転載することはできない。
  - そのため構築していない。
- 確認したこと：
  - `npm test` は 15/15 で通過。
  - ローカルの `sell-compare.html` と `index.html` を390px幅で確認した。公開JSONの読み込み（137種）、BOXを選んだときの価格の自動入力、再読込後の選択の復元を確かめた。横はみ出しもコンソールのエラーもなかった。
- 未確認事項・引き継ぎ：
  - `pokeca-price-compare` のJSONの形式（`schema_version` 2、`items[].high_yen` など）が変わると、プルダウンが「読み込めませんでした」になる。価格の手入力は引き続きできる。
  - 一覧は2011年から始まるので、新しい弾は下の方にある。新しい順に並べ替えるかは、利用者の判断を待っている。

### 2026-11-28｜Claude｜フリマ価格を「買取の1割増し」の参考価格に

- 状態：完了。基準は `main` の `c2c753e`。
- 方針（利用者の決定）：フリマ相場は自動では取得しない。代わりに、各社の買取価格の1割増しを「参考価格」として載せる。
  - 決定の前に調べたこと：フリマ各社の公式API・規約、ライセンス可能な相場データ、ユーザー投稿型。
  - 調査の結論：無料で、規約に沿って自動取得できる手段は見つからなかった。
  - 調査レポートはリポジトリの外の `C:\Users\keyan\works\research\reports\フリマ相場の自動取得方法.md` に置いた。
- 変更内容：
  - BOXを選ぶと、フリマ価格に「買取最高値 × 1.1」を100円単位に四捨五入した値を入れる。倍率は `FLEA_REFERENCE_RATE` で設定する。 [js/box-catalog.js](js/box-catalog.js)
  - フリマ価格の欄に「（参考価格）」を出す。手入力や±ボタンで値を変えたら、この表示を消す。注記にも、参考価格の出し方を書いた。 [js/page-sell-compare.js](js/page-sell-compare.js) · [index.html](index.html) · [sell-compare.html](sell-compare.html)
  - 前回入れた「損益分岐の価格」をフリマ価格に入れる処理は廃止した。
- 確認したこと：
  - `npm test` は 16/16 で通過。
  - ローカルの `sell-compare.html` を390px幅で確認した。
    - ハドウシーカーを選ぶと、買取 7,000円・フリマ 7,700円になり、「（参考価格）」が付く。
    - ±ボタンや手入力で値を変えると、「（参考価格）」が消える。
    - 再読込しても状態が戻る。
    - 横はみ出しもコンソールのエラーもなかった。
- 注意：1割増しでは、メルカリ（手数料10%）でもYahoo!フリマ（手数料5%）でも、送料を引くとほとんどのBOXで「買取が得」と判定される。

### 2026-11-28｜Claude｜フリマ参考価格の上乗せ率をBOXごとに5〜15%へ

- 状態：完了。基準は `main` の `5725852`。
- 経緯：1割増しで固定すると、手数料と送料のぶんでほぼ全BOXが「買取が得」と判定された。そこで利用者が、BOXごとに5〜15%を振り分ける方針に変えた。
- 変更内容：
  - 上乗せ率は、BOXのIDのハッシュ（FNV-1a）から5〜15の整数%で決める。同じBOXなら、何度開いても同じ率になる。 [js/box-catalog.js](js/box-catalog.js)
    - 範囲は `FLEA_MARKUP_MIN_PCT` / `FLEA_MARKUP_MAX_PCT` で設定する。
  - 注記には、そのBOXの率（例：「買取最高値の13%増し」）を出す。 [js/page-sell-compare.js](js/page-sell-compare.js)
- 確認したこと：
  - `npm test` は 17/17 で通過。
  - 実データ137種での率の散らばり：5%が6種、6%が9種、7%が12種、8%が15種、9%が15種、10%が12種、11%が17種、12%が10種、13%が11種、14%が13種、15%が17種。
  - メルカリ10%・送料520円・梱包120円で判定すると、フリマが得 26種・買取が得 110種・同額 1種。安いBOXは送料の比重が大きく、15%増しでも買取が得になりやすい。
  - ローカルの `sell-compare.html` を390px幅で確認した。ハドウシーカーは13%で 7,900円、151は12%で 50,400円になる。横はみ出しもコンソールのエラーもなかった。

### 2026-11-28｜Claude｜BOX一覧を新しい順に

- 状態：完了。基準は `main` の `961e19e`。
- 変更内容：
  - プルダウンを新しい順に変えた。シリーズは「いちばん新しいBOXの発売日」の新しい順、BOXは発売日の新しい順。同じ日は弾番号順、発売日のないものは最後に置く。 [js/box-catalog.js](js/box-catalog.js)
  - ラベル横の表示を「新しい順・買取相場は毎日更新」にした。 [index.html](index.html) · [sell-compare.html](sell-compare.html)
- 確認したこと：
  - `npm test` は 17/17 で通過。
  - ローカルで、先頭が「2026/11 ハドウシーカー」、末尾が「第4弾 ロケット団」になることを確かめた。シリーズの並びは MEGA → スペシャルBOX → SV → S&S → SM → XY・BW → 旧裏・その他。
  - 390px幅で横はみ出しもコンソールのエラーもなかった。

### 2026-12-24｜Claude｜追加の改善（参考価格の結論、売却の記録、表示速度）

- 状態：完了。ブランチは `claude/magical-bell-jkzjyh`、基準は `main` の `a7835a3`。`main` に入っていなかった記録のコミット `1927dcc` も取り込んだ。
- 変更内容：
  - 売却比較：フリマが参考価格のあいだは「どちらがお得」と断定せず、「メルカリで○円より高く売れるならフリマ」と分かれ目を答える。売値を入れると、これまでどおり判定する。共有する文とリンクにも参考価格を載せない。参考価格を入れる方針と5〜15%の率は変えていない。 [js/page-sell-compare.js](js/page-sell-compare.js)
    - 理由：136BOXをメルカリの条件で判定すると、買取店111・フリマ24・同額1となり、勝敗が機械的に決めた率でほぼ決まっていた。
  - BOX管理：「売れた」から売却を記録し、年ごとの売上・経費・利益の集計とCSVの出力・読み込みができる。保存キーは `tcg_profit_lab_sales_v1`。既存の保有リストの形式は変えていない。 [js/portfolio-sales.js](js/portfolio-sales.js) · [js/page-portfolio.js](js/page-portfolio.js) · [js/calculators.js](js/calculators.js)
  - PSA：同じカードの鑑定枚数からPSA10率を計算する欄を追加し、つまみを1%刻みにした。 [psa.html](psa.html)
  - 表示速度：Google Fonts をやめ、数字・英字だけの書体（20KB）を [assets/fonts/](assets/fonts/) に置いた。日本語は端末の書体で表示する。計算の準備ができてから描画し、読み込み中の画面のずれをなくした。
  - 使うJavaScriptを増やしたら、HTMLの `modulepreload` にも足す。漏れは `npm test` で分かる。
  - 共有ボタンを広告枠の上へ移し、FAQを4問追加した（Yahoo!フリマの手数料、発売直後のBOX、売却の記録、確定申告）。
- 確認したこと：
  - `npm test` 104件、`npm run test:e2e` 62件がすべて通過。
  - 幅320・360・390・768・1280pxで、全ページに横はみ出しとJavaScriptのエラーなし。axe-core の指摘0件（390px・1280px）。
  - 手元のLighthouse（スマホ設定）：トップの性能は88→96、転送量は929KB→240KB。画面のずれ（CLS、手元の実測）は、BOX管理のスマホ表示で0.758→0。
- 未確認事項・引き継ぎ：
  - PSAの料金は公式ページを直接読めていない（自動アクセスを受け付けないため）。二次情報では一致している。
  - 日本語の見え方は端末の書体によって変わる。iPhone・Androidの実機では見ていない。
- 提案（未実施）：BOXごとの個別ページ、相場ページへの提携リンクの設定、アクセス解析、問い合わせフォーム（`contactUrl`）。どれも利用者の判断を待つ。

### 2026-12-24｜Claude｜Amazonの用品リンクとA8.netの買取広告の置き直し

- 状態：作業ブランチ `claude/magical-bell-jkzjyh` で完了。基準は `main` の `bc5a6e1`。公開は利用者の確認を待つ。
- 依頼：Amazonのアフィリエイトを自然に増やす。A8.netの広告も合わせて検討する。
- 変更内容：
  - 計算結果の下：選んだ種類を買い取っているサービスだけを緑のボタンで出し、その下に、種類に合うAmazonの用品を1行ずつ並べる。フリマが得なときは、買取サービスを出さず、発送の用品だけにする。 [js/common.js](js/common.js) · [js/page-sell-compare.js](js/page-sell-compare.js)
  - ふるいちの表示先を直した。新品未開封品と鑑定品は買取対象外なのに、BOXや鑑定品を選んだ人にも出していた。シングルのときだけ出す。もえたく！は未開封BOX（シュリンク付き）・シングル・鑑定品が対象。 [js/monetization.js](js/monetization.js)
  - BOXを一覧から選ぶと、そのBOXのAmazonでの出品価格を調べるリンクが出る。
  - 説明を足し、その中に用品を置いた：トップの「発送と保管に使うもの」、売却比較の「売れたあとの梱包のしかた」、PSAの「提出するカードの入れ方」と「鑑定から戻ったあとの保管」、オリパの「当たったカードは、すぐに守る」、BOX管理の「売るまでの保管」。
  - いちばん上の帯に「文章の作成にAIを使っています」を足し、[about.html](about.html) に「AIの利用について」を足した。Amazonアソシエイトの2026年4月20日の改定で、AIで作ったコンテンツの表示が必要になったと、複数の解説記事が書いているため。
  - 値下げの表が画面からはみ出すとき（高額のBOX）も、キーボードで横に動かせるようにした。 [sell-compare.html](sell-compare.html)
  - 既存のA8.netのURL・計測画像・ボタンの文言と、Amazonの2商品（B0BS226SYW、B09N96XZMN）・トラッキングIDは変えていない。商品の写真・価格・レビューは使っていない。
  - 用品の足し方、置き場所の一覧、A8.netの次の候補は [MONETIZATION_GUIDE.md](MONETIZATION_GUIDE.md) に書いた。
- 確認したこと：
  - `npm test` 109件、`npm run test:e2e` 66件がすべて通過。
  - 幅320・360・390・768・1280pxで、全ページに横はみ出しとJavaScriptのエラーなし。axe-core の指摘0件（390px・1280px）。画面のずれ（CLS）は0.001以下。
  - 種類の切り替え、長いBOX名、PSAの見送りの画面も、幅320・390・1280pxで同じ結果。幅360px以上では、用品の説明が言葉の途中で折り返さない。
  - トラッキングIDを空にすると、Amazonのリンクと表示文がすべて消える。
- 根拠：
  - ふるいちの買取対象と送料：[ふるいち宅配買取](https://www.furu1.net/kaitori/post/card) · [利用規約](https://www.furu1.net/buyout-form/tos)
  - もえたく！の買取対象と返送料：[よくある質問](https://www.netoff.co.jp/moetaku/qa/)
  - PSAの提出のしかた：[PSA公式の送付ガイド](https://www.psacard.com/ja-JP/info/shipguide)
  - ドライボックスの内寸と付属品：[ナカバヤシ](https://www.nakabayashi.co.jp/product/detail/95224)
- 未確認事項・引き継ぎ：
  - 上の公式ページのうち、直接開いて読めたのはナカバヤシだけ。ほかは検索結果に出た公式ページの文で確かめた。
  - A8.netの2案件のボタンの文言が「自由テキスト」で作ったものかは、利用者の管理画面でしか分からない。
  - BOX相場のページ（`pokeca-price-compare` の `site/market/`）にも、同じ形の用品リンクを作業ブランチに用意した。Amazonアソシエイトにそのページが登録されているかを、利用者が確かめてから公開する。
- 提案（未実施）：このサイト専用のトラッキングID、カーナベル・トレトク・メルカリアンバサダーへの提携申請。

### 2026-12-29｜Claude｜AdSenseの審査用コードを追加

- 状態：完了。利用者の指示で `main` に公開。基準は `4b59c9c`。
- 変更内容：
  - 7ページの `<head>` に、AdSenseのコードを1回ずつ入れた。404ページとSearch Consoleの確認ファイルには入れていない。
  - 広告枠をオンにしたとき、同じスクリプトを二重に読み込まないようにした。 [js/common.js](js/common.js)
  - `ads.txt` は、同じ住所のトップを公開している `keyanbaitian6-cell.github.io` リポジトリに置いた。トップページにも同じコードを入れた。
- 確認したこと：`npm test` 116件、`npm run test:e2e` 66件がすべて通過。
- 引き継ぎ：広告枠（`ADSENSE_CONFIG`）はオフのまま。所有権の確認と審査の申し込みは利用者が行う。

### 報告のひな形

```markdown
### YYYY-MM-DD｜担当エージェント｜作業名

- 状態（進行中・完了・保留のいずれか）と、ブランチ・基準コミット
- 変更内容と対象ファイル
- 確認したことと結果（テストコマンド、画面、確認環境など）
- コミット・PR・公開の状況（該当する場合はリンク）
- 未確認事項・保留理由・次の担当に引き継ぐこと
```
