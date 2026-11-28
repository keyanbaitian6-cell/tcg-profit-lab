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

### 報告のひな形

```markdown
### YYYY-MM-DD｜担当エージェント｜作業名

- 状態（進行中・完了・保留のいずれか）と、ブランチ・基準コミット
- 変更内容と対象ファイル
- 確認したことと結果（テストコマンド、画面、確認環境など）
- コミット・PR・公開の状況（該当する場合はリンク）
- 未確認事項・保留理由・次の担当に引き継ぐこと
```
