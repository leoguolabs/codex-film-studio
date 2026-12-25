<div align="center">

<img alt="Codex Film Studio ロゴ" src="catalog/brand/studio-logo.svg" width="88" height="88">

# Codex Film Studio

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-Hant.md) | **日本語** | [हिन्दी](README.hi.md)

[![スタイルライブラリ](https://img.shields.io/badge/Style%20Library-live%20previews-ed9a7d)](https://leoguolabs.github.io/codex-film-studio/ja/)
[![GitHub stars](https://img.shields.io/github/stars/leoguolabs/codex-film-studio)](https://github.com/leoguolabs/codex-film-studio/stargazers)
[![コードライセンス](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![メディアライセンス](https://img.shields.io/badge/media-CC%20BY%204.0-green)](MEDIA-LICENSE.md)
[![Codex Skill](https://img.shields.io/badge/Codex-plugin%20%26%20skill-10a37f)](.agents/skills/codex-film/SKILL.md)

<p>
  <a href="https://x.com/LeoGuoLabs"><img src="docs/readme/follow-x.svg" alt="X で @LeoGuoLabs をフォロー" width="176" height="28"></a>
</p>

https://github.com/user-attachments/assets/3ae09892-3570-41f6-99c5-66b27878ef8e

<p>
  <strong>『句点』（The Full Stop）</strong> — <em>ひとつの点、76の画風。</em>（全 76 スタイルをコードで描いた 108 秒プロモーション短編）<br>
  <a href="https://leoguolabs.github.io/codex-film-studio/ja/#premiere"><strong>▶ 1080p プレミア上映を観る（日本語字幕対応）</strong></a> · <a href="https://github.com/leoguolabs/codex-film-studio/releases/download/finished-style-films-v1/full-stop-1080p-80addfa028b5.mp4">1080p MP4 をダウンロード</a>
</p>

[**カテゴリ別にスタイルを見る**](#スタイル一覧) · [**▶ オンライン・スタイルライブラリを開く**](https://leoguolabs.github.io/codex-film-studio/ja/) · [**🎬 ホワイトボード制作解説を見る**](https://leoguolabs.github.io/codex-film-studio/ja/cases/whiteboard-rebuild/) · [**🤝 新しいスタイルをコントリビュート**](CONTRIBUTING.md)

</div>

## これは何か

Codex やお手元のコーディングエージェントに、「滑車の仕組みを3分で解説するホワイトボード動画を作って」と伝えるだけです。エージェントが題材に合う映像スタイルを選び、このリポジトリの外側にクリーンな独立プロジェクトを作成し、台本執筆、コードによる作画・アニメーション、ナレーション音声・字幕・BGM・効果音の合成、レンダリング後のフレーム検査までを一貫して行い、完成した **1080p MP4** と **編集可能なソースプロジェクト一式** を手渡します。

これはブラックボックス型の AI 動画生成モデルでは**ありません**。すべてのフレーム、カメラワーク、字幕、効果音のタイミングが単一のタイムライン上でコードによって駆動されるため、文字は常に鮮明で、音と絵の同期もずれません。後から特定のセリフ1行、図解1枚、間の取り方だけをピンポイントで修正させることも簡単です。

すでに実写の撮影素材をお持ちの場合は、[用途に合った動画編集ソフトの選び方](https://leoguolabs.github.io/codex-film-studio/ja/guides/choose-video-editing-software/) や [Codex で実写動画をカット編集・字幕付け・BGM ミックスする方法](https://leoguolabs.github.io/codex-film-studio/ja/guides/how-to-edit-a-video-with-codex/) のガイドもご覧ください。

## 最新アップデート

> [!IMPORTANT]
> ### 🎬 映像スタイルと Codex プラグイン同梱パッケージャー
> [スタイル一覧](#スタイル一覧)から、ホワイトボード解説、孔版印刷アニメーション、セルアニメなどの制作キットを探せます。ローカル Codex プラグインをワンステップで生成するパッケージャーも同梱しています。

- **プレミア公開：[*『句点』（The Full Stop）*](https://leoguolabs.github.io/codex-film-studio/ja/#premiere)** · 赤い句点がスクリーンへ飛び出し、108 秒で全 76 の映像スタイルを旅するプロモーション短編。上のプレーヤーでそのまま再生できるほか、[オンライン上映ページ](https://leoguolabs.github.io/codex-film-studio/ja/#premiere)では日本語字幕付きの 1080p 本編を鑑賞できます。
- [**ピクセル・デスクトップ劇場**](https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=ja) で夜勤シフトへ。スクロールして字幕を整え、海辺の冊子を折り、2本の短編を鑑賞できます。
- [**陽だまりのカードリレー**](https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=ja) で机の上を前進。小さな本が予約棚へ歩き、2本目の短編では2匹の甲虫が切符売り場を切り盛りします。
- [**残光オシロスコープ**](https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=ja) で円の内側を転がる点をスクロール操作し、転がる円とうなり音を描いた2本の短編を視聴できます。
- **新しい試写室とスタイルを追加** · [*エマルジョン・ニードル（フィルム直彫り）*](https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=ja)（`scratch-film`）、[*銀塩ダブルエクスポージャー*](https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=ja)（`double-exposure`）、[*ミッドナイト・キーノート*](https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=ja)（`dark-keynote`）を公開。フレーム単位のフォーリー音響とオンラインプレビューを備えています。
- **統一されたプロジェクト操作コマンド** · 生成される各プロジェクトに `doctor`、`check`、`preview`、`build`、`verify`、`serve` スクリプトを標準装備。
- **明確な機能・再現範囲ラベル** · 各スタイルにシーンレンダラー、公開サンプル映像、元ソースバンドルの有無を明記しています（[一覧表を見る](styles/README.md#capabilities--能力与网页)）。

## インストール

**OpenAI Codex** 向けに設計されており、ローカルファイルとターミナルを扱える互換コーディングエージェント（Claude Code、Factory Droid、Cursor など）でもそのまま動作します。

### 方法 1：リポジトリをそのままエージェントに渡す（いちばん簡単）

ターミナル操作は不要です。次の文章をそのままエージェントに貼り付けてください：

```text
https://github.com/leoguolabs/codex-film-studio.git を新しいフォルダにクローンし、AGENTS.md と .agents/skills/codex-film/SKILL.md を読んで、私の企画から映像作品を制作してください。プロジェクト作成や環境構築、コマンド実行はすべてそちらで進めてください。
```

### 方法 2：Codex プラグインとしてインストール

GitHub から全 76 スタイルを含むプラグインをインストールし、作業フォルダーで新しい Codex チャットを開きます。

```bash
codex plugin marketplace add leoguolabs/codex-film-studio --ref plugin-v0.4.4
codex plugin add codex-film-studio@visiontrail
```

システム要件やアップデート手順、パッケージングの詳細は [docs/plugin.md](docs/plugin.md) を参照してください。

### 方法 3：クローンして Skill をシンボリックリンクする

```bash
git clone https://github.com/leoguolabs/codex-film-studio.git
cd codex-film-studio
ln -s "$(pwd)/.agents/skills/codex-film" ~/.codex/skills/codex-film
```

## 使い方

Codex（またはクローンしたリポジトリ内）でワークスペースを開き、作りたい映像を自然な言葉で伝えてください。プロジェクト作成、依存関係のインストール、レンダリング、品質検査までエージェントが自動で進めます。

| あなたの指示 | エージェントの動作 |
|---|---|
| `うるう日について解説する60秒のキャプション・ニュース動画を、日本語ナレーションと字幕付きで作って。` | ライブラリ外に新規プロジェクトを作成し、台本執筆、シーン描画、音声ミックス、フレーム検査を経て MP4 と編集可能なソースを納品 |
| `ワクチンの仕組みをわかりやすく伝える解説動画を作りたい。合うスタイルを選んで制作して。` | 題材に適したスタイルをライブラリから選定し、選定理由を説明したうえで本編を完成させる |
| `ミッドセンチュリー・カートゥーン（midcentury-cartoon）で、初心者向けのコーヒー入門2分動画を作って。` | `midcentury-cartoon` の造形規則とレンダラーを使い、テーマに合わせたキャラクターと場面を描き起こして 1080p MP4 とプロジェクトを出力 |
| `冒頭のテンポを少し落として、語り口をやわらかくし、9:16 の縦型版も書き出して。` | 同じプロジェクト内で作画、音声尺、字幕配置、効果音タイミングを連動して更新 |
| `ホワイトボード解説（whiteboard）の公式サンプル映像を元ソースから完全再現して。` | 検証済みの公開アセットを取得して公式サンプルを再ビルド（元ソースバンドルが非公開のスタイルでは、ごまかさずに不足素材を明示） |

<details>
<summary><b>新規映像制作のスタータープロンプト（クリックしてコピー）</b></summary>

```text
[スタイル名、例: Mid-century Cartoon] スタイルを使って、[対象視聴者] 向けに [テーマ] を解説する [尺、例: 2分] の映像作品を、[日本語/英語/中国語] のナレーションと字幕付きで制作してください。独立プロジェクトの作成と環境構築から、台本執筆、作画・アニメーション、音声ミックスまで自動で進め、書き出したフレームと音声を検査して表示崩れやタイミングずれを修正したうえで、1080p MP4 と編集可能なプロジェクトフォルダを納品してください。
```

</details>

## スタイル一覧

<!-- capability-summary:start -->

**76 種類のスタイル** · 72 個の実行可能な制作キット（うち 1 個は編集可能な完全サンプルプロジェクト付き：ホワイトボード解説）

<!-- capability-summary:end -->

下のカテゴリリンクから各スタイルのループプレビューへ移動できます。プレビュー画像をクリックするとスタイルページまたはスタイルガイドが開きます。公開済みの本編があるものは **サンプルを見る** から視聴できます。レンダラーや元ソースの提供状況は [機能一覧表](styles/README.md#capabilities--能力与网页) を参照してください。

<!-- style-atlas:start -->

[編集とドキュメンタリー](#編集とドキュメンタリー) · [絵画とイラストレーション](#絵画とイラストレーション) · [スケッチとボード](#スケッチとボード) · [伝統工芸](#伝統工芸) · [版画とコラージュ](#版画とコラージュ) · [モーショングラフィックスとタイポグラフィ](#モーショングラフィックスとタイポグラフィ) · [工学図解](#工学図解) · [カートゥーンとマンガ](#カートゥーンとマンガ) · [ゲーム表現](#ゲーム表現) · [フィルムと光学効果](#フィルムと光学効果) · [画面とインターフェース](#画面とインターフェース) · [ミニチュアと紙舞台](#ミニチュアと紙舞台) · [科学イメージングと測量](#科学イメージングと測量) · [データと地図](#データと地図)

### 編集とドキュメンタリー

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/caption-news.gif" alt="字幕ニュース — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=ja"><strong>字幕ニュース</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/newsreel.gif" alt="ニュース映画 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=ja"><strong>ニュース映画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=ja"><img src="docs/readme/motion/countdown.gif" alt="ライブ・カウントダウン分割画面 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=ja"><strong>ライブ・カウントダウン分割画面</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/city-symphony.gif" alt="都市交響曲 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=ja"><strong>都市交響曲</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/visual-investigation.gif" alt="ビジュアル調査報道 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=ja"><strong>ビジュアル調査報道</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/telestrator.gif" alt="スポーツ・テレストレーター（戦術ボード） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=ja"><strong>スポーツ・テレストレーター（戦術ボード）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### 絵画とイラストレーション

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/watercolor.gif" alt="水彩フィールドジャーナル — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=ja"><strong>水彩フィールドジャーナル</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/impasto.gif" alt="インパスト厚塗り油彩 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=ja"><strong>インパスト厚塗り油彩</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/urban-sketch.gif" alt="アーバンスケッチ・ペンと淡彩 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=ja"><strong>アーバンスケッチ・ペンと淡彩</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/colored-pencil.gif" alt="色鉛筆サイエンス図解 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=ja"><strong>色鉛筆サイエンス図解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/luminous-worlds.gif" alt="ルミナス・ワールド — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=ja"><strong>ルミナス・ワールド</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/vivid-science.gif" alt="ビビッド・サイエンス — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=ja"><strong>ビビッド・サイエンス</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=ja"><img src="docs/readme/motion/firefly-pointillism.gif" alt="ファイアフライ・ノクターン（蛍火点描） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=ja"><strong>ファイアフライ・ノクターン（蛍火点描）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### スケッチとボード

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=ja"><img src="docs/readme/motion/whiteboard.gif" alt="ホワイトボード解説 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=ja"><strong>ホワイトボード解説</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=ja">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=ja"><img src="docs/readme/motion/marker-paper.gif" alt="紙とマーカーの速写 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=ja"><strong>紙とマーカーの速写</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/ipad-sketch.gif" alt="タブレット・スケッチ解説 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=ja"><strong>タブレット・スケッチ解説</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/sketchnote.gif" alt="スケッチノート（図解ノート） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=ja"><strong>スケッチノート（図解ノート）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/stick-explainer.gif" alt="棒人間エクスプレイナー — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=ja"><strong>棒人間エクスプレイナー</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### 伝統工芸

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/ink-wash.gif" alt="宣紙水墨画 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=ja"><strong>宣紙水墨画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=ja"><img src="docs/readme/motion/shadow-puppet.gif" alt="灯下の影絵芝居 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=ja"><strong>灯下の影絵芝居</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=ja"><img src="docs/readme/motion/papercut-red.gif" alt="朱色の切り紙（剪紙） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=ja"><strong>朱色の切り紙（剪紙）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=ja">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=ja"><img src="docs/readme/motion/paper-lantern.gif" alt="ペーパー・ライトボックス — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=ja"><strong>ペーパー・ライトボックス</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=ja">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=ja#light"><img src="docs/readme/motion/stained-glass.gif" alt="ステンドグラス — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=ja#light"><strong>ステンドグラス</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/gilded-miniature.gif" alt="金箔ミニアチュール細密画 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=ja"><strong>金箔ミニアチュール細密画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/illuminated-folktale.gif" alt="彩飾写本フォークテイル — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=ja"><strong>彩飾写本フォークテイル</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### 版画とコラージュ

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/woodcut.gif" alt="簀の目紙の木版画 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=ja"><strong>簀の目紙の木版画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/ukiyoe.gif" alt="浮世絵木版画 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=ja"><strong>浮世絵木版画</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/copperplate.gif" alt="銅版画ナチュラルヒストリー — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=ja"><strong>銅版画ナチュラルヒストリー</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/risograph.gif" alt="リソグラフ孔版印刷 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=ja"><strong>リソグラフ孔版印刷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/silkscreen-poster.gif" alt="シルクスクリーン旅行ポスター — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=ja"><strong>シルクスクリーン旅行ポスター</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=ja#cover"><img src="docs/readme/motion/pop-art.gif" alt="ポップアート・シルクスクリーン — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=ja"><strong>ポップアート・シルクスクリーン</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=ja#cover">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/halftone-dossier.gif" alt="ハーフトーン調査ファイル — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=ja"><strong>ハーフトーン調査ファイル</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=ja"><img src="docs/readme/motion/art-collage.gif" alt="アートコラージュ — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=ja"><strong>アートコラージュ · 紙絵巻</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=ja#film">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=ja"><img src="docs/readme/motion/vintage-collage.gif" alt="ヴィンテージ銅版画コラージュ — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=ja"><strong>ヴィンテージ銅版画コラージュ</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### モーショングラフィックスとタイポグラフィ

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=ja#films"><img src="docs/readme/motion/art-deco.gif" alt="アール・デコ — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=ja"><strong>アール・デコ</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=ja#films">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/spy-titles.gif" alt="切り紙スパイ映画タイトル — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=ja"><strong>切り紙スパイ映画タイトル</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=ja#journey"><img src="docs/readme/motion/pictogram-motion.gif" alt="ピクトグラム・モーション — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=ja#journey"><strong>ピクトグラム・モーション</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=ja"><img src="docs/readme/motion/bauhaus-shapes.gif" alt="バウハウス幾何 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=ja"><strong>バウハウス幾何</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=ja"><img src="docs/readme/motion/silhouette-rhythm.gif" alt="シルエット・リズム — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=ja"><strong>シルエット・リズム</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=ja"><img src="docs/readme/motion/scale-zoom.gif" alt="スケール・ズーム — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=ja"><strong>スケール・ズーム</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### 工学図解

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/blueprint.gif" alt="サイアノタイプ青写真製図室 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=ja"><strong>サイアノタイプ青写真製図室</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=ja"><img src="docs/readme/motion/line-cutaway.gif" alt="線画カットアウェイ断面図 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=ja"><strong>線画カットアウェイ断面図</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=ja">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/exploded-teardown.gif" alt="分解図ティアダウン — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=ja"><strong>分解図ティアダウン</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/precise-mechanism.gif" alt="メカニズム・アトラス（分色機構図譜） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=ja"><strong>メカニズム・アトラス（分色機構図譜）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/foldout-manual.gif" alt="折り畳み組立マニュアル — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=ja"><strong>折り畳み組立マニュアル</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/pen-plotter.gif" alt="ランプの下のペンプロッター — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=ja"><strong>ランプの下のペンプロッター</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/assembly-line-diagram.gif" alt="工場カットアウェイ劇場 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=ja"><strong>工場カットアウェイ劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=ja"><img src="docs/readme/frames/copper-signal.jpg" alt="カッパー・シグナル（基板回路ドキュメンタリー） — 映像フレーム" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=ja"><strong>カッパー・シグナル（基板回路ドキュメンタリー）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### カートゥーンとマンガ

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=ja"><img src="docs/readme/motion/midcentury-cartoon.gif" alt="ミッドセンチュリー・カートゥーン — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=ja"><strong>ミッドセンチュリー・カートゥーン</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=ja">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/rubber-hose.gif" alt="ラバーホース・マチネ劇場 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=ja"><strong>ラバーホース・マチネ劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/night-shift-cels.gif" alt="ナイトシフト・セルアニメ — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=ja"><strong>ナイトシフト・セルアニメ</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=ja"><img src="docs/readme/motion/scifi-sitcom.gif" alt="SFシットコム・トゥーン — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=ja"><strong>SFシットコム・トゥーン</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=ja">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=ja#reel"><img src="docs/readme/motion/manga-panels.gif" alt="動くモノクロ漫画コマ割り — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=ja"><strong>動くモノクロ漫画コマ割り</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=ja#reel">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/comic-history.gif" alt="真鍮ピン地図コミック劇場 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=ja"><strong>真鍮ピン地図コミック劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### ゲーム表現

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=ja"><img src="docs/readme/motion/pixel-rpg.gif" alt="カートリッジ・シアター（16ビットRPG） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=ja"><strong>カートリッジ・シアター（16ビットRPG）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=ja"><img src="docs/readme/motion/microgame.gif" alt="マイクロゲーム・フレンジー — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=ja"><strong>マイクロゲーム・フレンジー · 真夜中のパン屋</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=ja#films">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/score-track.gif" alt="スコア・トラック（楽譜レール） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=ja"><strong>スコア・トラック（楽譜レール）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/one-bit-inquiry.gif" alt="1ビット二色ミステリー — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=ja"><strong>1ビット二色ミステリー</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### フィルムと光学効果

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=ja"><img src="docs/readme/motion/scratch-film.gif" alt="エマルジョン・ニードル（フィルム直彫り） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=ja"><strong>エマルジョン・ニードル（フィルム直彫り）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=ja"><img src="docs/readme/motion/double-exposure.gif" alt="シルバー・ウィンドウ二重露光 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=ja"><strong>シルバー・ウィンドウ二重露光</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=ja"><img src="docs/readme/frames/neon-tubes.jpg" alt="レインリット・グラス（雨夜のネオン管） — 映像フレーム" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=ja"><strong>レインリット・グラス（雨夜のネオン管）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### 画面とインターフェース

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/dark-keynote.gif" alt="ミッドナイト・キーノート — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=ja"><strong>ミッドナイト・キーノート</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=ja"><img src="docs/readme/motion/desktop-pixel.gif" alt="デスクトップ・ピクセルシアター — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=ja"><strong>デスクトップ・ピクセルシアター</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/hologram-hud.gif" alt="SFホログラム HUD — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=ja"><strong>SFホログラム HUD</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### ミニチュアと紙舞台

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=ja"><img src="docs/readme/motion/workbench-clay.gif" alt="ワークベンチ・クレイ — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=ja"><strong>ワークベンチ・クレイ</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=ja"><img src="docs/readme/motion/popup-storybook.gif" alt="飛び出す絵本（ポップアップ・ブック） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=ja"><strong>飛び出す絵本（ポップアップ・ブック）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=ja">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=ja"><img src="docs/readme/motion/sunlit-relay.gif" alt="サンリット・カードリレー — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=ja"><strong>サンリット・カードリレー</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### 科学イメージングと測量

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=ja"><img src="docs/readme/motion/satellite-briefing.gif" alt="衛星ブリーフィング — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=ja"><strong>衛星ブリーフィング</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=ja">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=ja#films"><img src="docs/readme/motion/lidar-survey.gif" alt="LiDAR 点群測量 — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=ja"><strong>LiDAR 点群測量</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=ja#films">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/molecular-stage.gif" alt="モレキュラー・ステージ（分子劇場） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=ja"><strong>モレキュラー・ステージ（分子劇場）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=ja"><img src="docs/readme/frames/phosphor-scope.jpg" alt="フォスファー・スコープ（蛍光オシロスコープ） — 映像フレーム" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=ja"><strong>フォスファー・スコープ（蛍光オシロスコープ）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

### データと地図

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=ja#films"><img src="docs/readme/motion/line-chart-comedy.gif" alt="アニメーション折れ線チャート・コメディ — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=ja"><strong>アニメーション折れ線チャート・コメディ</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=ja#films">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/isometric-route.gif" alt="アイソメトリック・ルートアトラス — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=ja"><strong>アイソメトリック・ルートアトラス</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/iso-infographic.gif" alt="アイソメトリック図解（インフォグラフィック） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=ja"><strong>アイソメトリック図解（インフォグラフィック）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=ja#screening"><img src="docs/readme/motion/prismatic-atlas.gif" alt="プリズマティック・アトラス — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=ja"><strong>プリズマティック・アトラス</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=ja"><img src="docs/readme/motion/streamline-atlas.gif" alt="ストリームライン・アトラス（流線海図） — サンプル映像プレビュー" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=ja"><strong>ストリームライン・アトラス（流線海図）</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=ja#screening">サンプルを見る</a></sub>
</td>
</tr>
</table>

<!-- style-atlas:end -->

## 納品されるもの

すべての映像作品はリポジトリ外の独立フォルダ（既定では `../codex-film-studio-projects/<プロジェクト名>`）に作成されるため、スタイルライブラリ本体を汚さず、作品ごとに独立して管理・再編集できます。

| 成果物 | 内容 |
|---|---|
| **完成動画** | `MP4`（1080p H.264）。同期済みナレーション、焼き込み字幕、BGM、効果音を収録 |
| **字幕ファイル** | 同一タイムラインクロックから生成されるフレーム精度の `VTT` / `SRT` 字幕 |
| **編集可能なプロジェクト** | `content/production.json`、`src/scene.mjs`、スタイルレンダラー、フォント、音声ステムを含む独立フォルダ |
| **標準 CLI コマンド** | `npm run doctor`、`check`、`preview`（高速・低解像度の部分確認）、`build`、`verify`、`serve` |
| **品質検査・試写ツール** | フレーム抽出、コンタクトシート、キャラクター顔の一貫性クロップ、MP4 デコード検証 |

## 動作要件

| ツール | 用途 |
|---|---|
| **macOS または Linux**（Windows は WSL2） | シェルスクリプト、レンダリングパイプライン、音声ツールの実行 |
| **Python 3.11+**（`venv` と `pip`） | プロジェクト生成、ビルド制御、TTS ヘルパー、成果物検証 |
| **Node.js 22+**（24 推奨）と `npm` | Canvas / Three.js シーンレンダリングと各プロジェクトのスクリプト実行 |
| **FFmpeg & FFprobe** | 音声ミキシング、色空間を保持した H.264 エンコード、フレーム抽出、デコード検査 |

手元の WAV 録音を使うか、好みの音声合成ツールを指定できます。同梱の Edge TTS を使う場合はインターネット接続が必要ですが、個人の API キーは不要です。完成した音声の長さに合わせてカットと字幕を配置します。

<details>
<summary><b>手動コマンド参考：ホワイトボード解説のサンプル映像をローカルで再ビルドする</b></summary>

通常はエージェントが自動で実行しますが、リポジトリのルートから手動で公開デモをビルドすることもできます：

```bash
python3 scripts/fetch_demo.py --edition short
cd styles/whiteboard/studio
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# まず8秒間のプレビューを描画し、続けて3分間の本編をフルビルド
node scripts/render.mjs --start 0 --end 8 --width 960 --out media/preview.mp4
.venv/bin/python scripts/build.py --skip-atlases
python3 scripts/serve.py
```

ブラウザで `http://127.0.0.1:8246/` を開くとプレビューできます。完成した動画は `styles/whiteboard/studio/media/does-ai-help-you-learn-3min.mp4` に保存されます。（長尺版もビルドする場合は `fetch_demo.py` に `--edition all`、ビルド時に `--edition long` を指定してください。）

</details>

<details>
<summary><b>リポジトリ構成とコントリビューション</b></summary>

```text
codex-film-studio/
├── AGENTS.md                # コーディングエージェント向けの基本行動指針
├── DIRECTOR.md              # 構成・テンポ・映像演出のディレクションガイド
├── TECHNIQUE.md             # ビルドパイプライン・タイムライン同期・技術規約
├── styles.json              # スタイル一覧と提供機能のマスターレジストリ
├── styles/<id>/             # 各スタイルパッケージ（STYLE.md、starter/ または studio/、showcase/）
├── methods/                 # スタイル横断ワークフロー（ナレーション、フォーリー、連続性検査、再現手順）
├── runtime/                 # 共通ビルド・音声ミキサー・字幕・検証ランタイム
├── scripts/                 # 新規作成（new_film.py）、プラグイン生成、カタログ同期、自動テスト
├── catalog/                 # オンライン試写室ポータルとスタイル検索 UI アセット
└── .agents/skills/          # エージェントスキル（codex-film 本体と個別スタイルスキル）
```

新しい映像スタイルを追加する場合は、再利用可能な視覚ルール、空のスターターテンプレート、汎用ツールを `styles/<id>/` に配置し、`styles.json` に登録してから `python3 scripts/update_style_index.py` を実行してカタログを同期してください。特定作品の台本、人物ポートレート、レンダリング済み動画は外部プロジェクトフォルダに保ち、本リポジトリには含めないでください。詳細は [CONTRIBUTING.md](CONTRIBUTING.md) と [docs/pages.md](docs/pages.md) を参照してください。

</details>

## 音声・アセット・サンプル再現について

- **軽量な Git リポジトリ：** Git にはソースコード、オープンライセンスのフォント、軽量な楽器サンプルのみを収録しています。本編動画、ナレーション WAV、タイミングマニフェストは SHA-256 検証付きの GitHub Releases で配信されます。
- **誠実なサンプル再現：** サンプル映像をそのまま再現するには、元のコンポジションとソースアセットが必要です。ホワイトボード解説には公開デモ取得スクリプト（`scripts/fetch_demo.py`）が付属し、その他のスタイルでは書き出し済みのソースバンドル（`--replay-bundle`）を使用します。詳細は [methods/reproduction.md](methods/reproduction.md#portable-archives-and-acquisition) を参照してください。
- **実在人物の肖像：** スタイルパッケージに実在人物の顔アセットを同梱することはありません。実在の人物を登場させる場合は、外部プロジェクト側で参照ポートレートを用意してください。

## ライセンスと謝辞

- **コード・ドキュメント・レイアウト：** [MIT License](LICENSE)
- **オリジナルサンプル映像およびスチル：** [CC BY 4.0](MEDIA-LICENSE.md)
- **サードパーティ製アセット：** 同梱フォント、楽器サンプル、アーカイブ映像、衛星画像にはそれぞれの元ライセンスとクレジット条件が適用されます。[フレーム出典クレジット](docs/readme/README.md#frame-sources)、[ホワイトボードサンプルのクレジット](styles/whiteboard/studio/CREDITS.md)、[README アートワーク解説](docs/readme/README.md) を参照してください。

**[LeoGuoLabs](https://x.com/LeoGuoLabs)** が OpenAI Codex を用いて制作しました。映像スタイルライブラリの着想は [@lemomo_ai](https://x.com/lemomo_ai) による **[LemoLab / lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)** から得ています。

## Star 推移

<a href="https://www.star-history.com/#leoguolabs/codex-film-studio&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
  </picture>
</a>
