<div align="center">

<img alt="Codex Film Studio 標誌" src="catalog/brand/studio-logo.svg" width="88" height="88">

# Codex Film Studio

[English](README.md) | [简体中文](README.zh-CN.md) | **繁體中文** | [日本語](README.ja.md) | [हिन्दी](README.hi.md)

[![風格片庫](https://img.shields.io/badge/風格片庫-線上預覽-ed9a7d)](https://leoguolabs.github.io/codex-film-studio/zh-hant/)
[![GitHub stars](https://img.shields.io/github/stars/leoguolabs/codex-film-studio)](https://github.com/leoguolabs/codex-film-studio/stargazers)
[![程式碼許可](https://img.shields.io/badge/程式碼-MIT-blue)](LICENSE)
[![媒體許可](https://img.shields.io/badge/樣片與劇照-CC%20BY%204.0-green)](MEDIA-LICENSE.md)
[![Codex Skill](https://img.shields.io/badge/Codex-外掛與技能-10a37f)](.agents/skills/codex-film/SKILL.md)

<p>
  <a href="https://x.com/LeoGuoLabs"><img src="docs/readme/follow-x.svg" alt="在 X 關注 @LeoGuoLabs" width="176" height="28"></a>
</p>

https://github.com/user-attachments/assets/3ae09892-3570-41f6-99c5-66b27878ef8e

<p>
  <strong>《句號》（The Full Stop）</strong> — <em>一個句號，76 種畫風。</em>（108 秒程式碼渲染宣傳片，一口氣走過全部 76 種視覺風格）<br>
  <a href="https://leoguolabs.github.io/codex-film-studio/zh-hant/#premiere"><strong>▶ 線上觀看 1080p 首映（含繁體中文字幕）</strong></a> · <a href="https://github.com/leoguolabs/codex-film-studio/releases/download/finished-style-films-v1/full-stop-1080p-80addfa028b5.mp4">下載 1080p MP4</a>
</p>

[**按類別瀏覽風格**](#風格庫一覽) · [**▶ 開啟線上風格片庫**](https://leoguolabs.github.io/codex-film-studio/zh-hant/) · [**🎬 檢視白板樣片拆解**](https://leoguolabs.github.io/codex-film-studio/zh-hant/cases/whiteboard-rebuild/) · [**🤝 貢獻新風格**](CONTRIBUTING.md)

</div>

## 它是做什麼的

直接對 Codex（或其他程式設計 Agent）說一句：「幫我用白板風格做一支 3 分鐘短片，講清楚滑輪為什麼省力。」Agent 會自動挑好視覺風格，在倉庫外新建一個乾淨的獨立工程，寫口播稿、用程式碼畫畫面做動畫、配好人聲與音樂音效、逐幀檢查成片，最後把 **1080p MP4 成片**和**全套可編輯原始碼工程**一起交給你。

它**不是**黑盒文生影片大模型。短片裡的每一幀畫面、每一次運鏡、每一句字幕和每一個音效點位，全都由程式碼在同一條時間軸上精確生成——文字清晰不糊、音畫嚴格對齊，哪句臺詞或哪個鏡頭不滿意，隨時讓 Agent 定點重改。

如果你手裡已經有現成的實拍影片素材，也可以看看這兩篇指南：[怎麼按需求選剪輯軟體](https://leoguolabs.github.io/codex-film-studio/zh-hant/guides/choose-video-editing-software/)，或者[直接用 Codex 剪影片、加字幕和配樂](https://leoguolabs.github.io/codex-film-studio/zh-hant/guides/how-to-edit-a-video-with-codex/)。

## 最近更新

> [!IMPORTANT]
> ### 🎬 視覺風格與 Codex 外掛一鍵打包
> 在[風格目錄](#風格庫一覽)裡可以找到白板手繪、孔版印刷、賽璐璐動畫等製作包。風格庫支援一鍵打包為本地 Codex 外掛。

- **宣傳片首映：[*《句號》（The Full Stop）*](https://leoguolabs.github.io/codex-film-studio/zh-hant/#premiere)** · 一個小紅句號提早走進銀幕，在 108 秒內一口氣穿越全部 76 種視覺風格；可直接在上方播放，或前往[線上首映頁](https://leoguolabs.github.io/codex-film-studio/zh-hant/#premiere)觀看 1080p 繁體中文字幕完整版。
- 進入[**畫素桌面劇場**](https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh-Hant)，用滾輪幫飛蛾推齊字幕、跟甲蟲折一本海岸小志，再看兩部正片。
- 進入[**日光紙卡接力**](https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh-Hant)，用滾輪送小書去取書格，再看兩隻甲蟲接手售票臺。
- 在[**熒光示波器**](https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh-Hant)裡用滾輪畫出一條直徑，再看兩部關於小輪與拍頻的英文短片。
- **新增多款風格與線上展映廳**：上線 [*膠片直刻*](https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh-Hant)（`scratch-film`）、[*銀鹽雙重曝光*](https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh-Hant)（`double-exposure`）、[*暗夜軟體釋出*](https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh-Hant)（`dark-keynote`）等風格，配套逐幀踩點擬音（Foley）與線上預覽。
- **統一的工程操作命令**：生成的獨立專案自帶 `doctor`、`check`、`preview`、`build`、`verify` 和 `serve` 命令，環境自檢、快速預覽和成片驗收一步到位。
- **透明的能力與復刻標註**：每種風格有沒有內建渲染器、有沒有公開樣片、能不能拿到原片工程，都在[能力一覽表](styles/README.md#capabilities--能力與網頁)裡寫得明明白白。

## 安裝

專為 **OpenAI Codex** 打磨，同樣適用於支援本地檔案與終端操作的程式設計 Agent（如 Claude Code、Factory Droid、Cursor 等）。

### 方式一：直接把連結發給 Agent（最省事）

不用自己敲命令，把下面這段話發給你的 Agent 就行：

```text
請把 https://github.com/leoguolabs/codex-film-studio.git 克隆到新資料夾，閱讀 AGENTS.md 和 .agents/skills/codex-film/SKILL.md，然後根據我的需求製作短片。建立專案、配環境和跑命令都由你自動完成。
```

### 方式二：安裝 Codex 外掛

從 GitHub 安裝包含 76 種風格的外掛，然後在工作區開啟新的 Codex 對話。

```bash
codex plugin marketplace add leoguolabs/codex-film-studio --ref plugin-v0.4.4
codex plugin add codex-film-studio@visiontrail
```

依賴說明、外掛升級與打包細節見 [docs/plugin.md](docs/plugin.md)。

### 方式三：手動克隆並軟鏈 Skill

```bash
git clone https://github.com/leoguolabs/codex-film-studio.git
cd codex-film-studio
ln -s "$(pwd)/.agents/skills/codex-film" ~/.codex/skills/codex-film
```

## 怎麼用

不需要記任何指令碼引數，直接用大白話告訴 Agent 你想拍什麼，建立工程、裝依賴、渲染合成和抽幀檢查全由它搞定。

| 你怎麼說 | Agent 會做什麼 |
|---|---|
| `用字幕新聞風格做一支 60 秒的閏日科普短片，配中文旁白和字幕。` | 在倉庫外新建獨立工程，寫稿、生成畫面、混音壓制、逐幀檢查，最後交付 MP4 和可修改原始碼 |
| `我想做一支講明白疫苗原理的短片，幫我挑個合適的風格直接做出來。` | 從風格庫裡挑選適合選題的風格，說明理由，再完成影片製作 |
| `用 50 年代平塗卡通（midcentury-cartoon）做一支 2 分鐘的咖啡入門短片。` | 按該風格的色彩與表演規範繪製全新角色和場景，輸出 1080p 成片和工程原始碼 |
| `開頭節奏慢一點，旁白語氣再自然點，順便匯出一版 9:16 豎屏。` | 在同一個專案裡聯動修改畫面構圖、配音時長、字幕位置和音效卡點 |
| `幫我原樣復刻白板講解（whiteboard）的官方樣片。` | 自動拉取校驗過的官方樣片素材並重新渲染成片（如果某個風格的原始工程未公開，Agent 會實話實說，絕不拿新編內容糊弄） |

<details>
<summary><b>新片開拍通用提示詞（點選展開復制）</b></summary>

```text
請用 [風格名稱，例如 Mid-century Cartoon] 風格，面向 [目標觀眾] 製作一支關於 [主題] 的 [時長，例如 2 分鐘] 短片，使用 [中文/英文] 配音和字幕。請你自動建立獨立專案並配置環境，完成指令碼、畫面繪製、動畫與混音；檢查最終畫面與音軌，修復穿幫或錯位問題後，交付 1080p MP4 和可編輯工程目錄。
```

</details>

## 風格庫一覽

<!-- capability-summary:start -->

**76 種風格** · 72 個可執行製作包，其中 1 個附完整可編輯樣片工程（白板講解）

<!-- capability-summary:end -->

從下方導航跳到對應類別，瀏覽各風格的迴圈動圖。點選動圖可開啟風格頁或風格說明，點選**播放樣片**可觀看已公開的完整影片。渲染器和原工程的可用情況見[逐風格能力表](styles/README.md#capabilities--能力與網頁)。

<!-- style-atlas:start -->

[剪輯與紀實](#剪輯與紀實) · [繪畫與插畫](#繪畫與插畫) · [速寫與板書](#速寫與板書) · [傳統手工藝](#傳統手工藝) · [版畫與拼貼](#版畫與拼貼) · [動態圖形與字型](#動態圖形與字型) · [工程圖解](#工程圖解) · [卡通與漫畫](#卡通與漫畫) · [遊戲畫風](#遊戲畫風) · [膠片與光學效果](#膠片與光學效果) · [螢幕與介面](#螢幕與介面) · [微縮模型與紙藝舞臺](#微縮模型與紙藝舞臺) · [科學成像與測繪](#科學成像與測繪) · [資料與地圖](#資料與地圖)

### 剪輯與紀實

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/caption-news.gif" alt="字幕新聞 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh-Hant"><strong>字幕新聞</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/newsreel.gif" alt="復古新聞片 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh-Hant"><strong>復古新聞片</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/newsreel/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/countdown.gif" alt="實時倒計時分屏 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=zh-Hant"><strong>實時倒計時分屏</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/countdown/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/city-symphony.gif" alt="城市交響曲 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh-Hant"><strong>城市交響曲</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/city-symphony/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/visual-investigation.gif" alt="視覺調查 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh-Hant"><strong>視覺調查</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/visual-investigation/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/telestrator.gif" alt="體育戰術板 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh-Hant"><strong>體育戰術板</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/telestrator/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 繪畫與插畫

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/watercolor.gif" alt="水彩田野手記 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh-Hant"><strong>水彩田野手記</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/watercolor/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/impasto.gif" alt="厚塗油畫 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh-Hant"><strong>厚塗油畫</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/impasto/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/urban-sketch.gif" alt="城市速寫 · 鋼筆淡彩 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh-Hant"><strong>城市速寫 · 鋼筆淡彩</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/urban-sketch/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/colored-pencil.gif" alt="彩鉛科普插畫 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh-Hant"><strong>彩鉛科普插畫</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/colored-pencil/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/luminous-worlds.gif" alt="明彩世界 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh-Hant"><strong>明彩世界</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/luminous-worlds/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/vivid-science.gif" alt="鮮彩科學動畫 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh-Hant"><strong>鮮彩科學動畫</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vivid-science/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/firefly-pointillism.gif" alt="螢光點彩 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=zh-Hant"><strong>螢光點彩</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/firefly-pointillism/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 速寫與板書

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh-Hant"><img src="docs/readme/motion/whiteboard.gif" alt="白板講解 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh-Hant"><strong>白板講解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/whiteboard/studio/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/marker-paper.gif" alt="馬克筆白紙速寫 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh-Hant"><strong>馬克筆白紙速寫</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/marker-paper/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/ipad-sketch.gif" alt="平板速寫講解 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh-Hant"><strong>平板速寫講解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ipad-sketch/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/sketchnote.gif" alt="視覺筆記 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh-Hant"><strong>視覺筆記</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sketchnote/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/stick-explainer.gif" alt="火柴人講解 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh-Hant"><strong>火柴人講解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stick-explainer/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 傳統手工藝

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/ink-wash.gif" alt="宣紙寫意水墨 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh-Hant"><strong>宣紙寫意水墨</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ink-wash/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/shadow-puppet.gif" alt="燈下皮影 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh-Hant"><strong>燈下皮影</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/shadow-puppet/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/papercut-red.gif" alt="硃紅窗花剪紙 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh-Hant"><strong>硃紅窗花剪紙</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/papercut-red/showcase/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/paper-lantern.gif" alt="紙雕燈影 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh-Hant"><strong>紙雕燈影</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/paper-lantern/showcase/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh-Hant#light"><img src="docs/readme/motion/stained-glass.gif" alt="彩色玻璃窗 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh-Hant#light"><strong>彩色玻璃窗</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/stained-glass/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/gilded-miniature.gif" alt="金箔彩繪 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh-Hant"><strong>金箔彩繪</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/gilded-miniature/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/illuminated-folktale.gif" alt="彩飾手抄本動畫 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh-Hant"><strong>彩飾手抄本動畫</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/illuminated-folktale/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 版畫與拼貼

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/woodcut.gif" alt="木刻版畫 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh-Hant"><strong>木刻版畫</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/woodcut/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/ukiyoe.gif" alt="浮世繪木版畫 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh-Hant"><strong>浮世繪木版畫</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/ukiyoe/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/copperplate.gif" alt="銅版博物圖譜 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh-Hant"><strong>銅版博物圖譜</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/copperplate/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/risograph.gif" alt="孔版套色印刷 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh-Hant"><strong>孔版套色印刷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/risograph/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/silkscreen-poster.gif" alt="絲印旅行海報 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh-Hant"><strong>絲印旅行海報</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silkscreen-poster/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh-Hant#cover"><img src="docs/readme/motion/pop-art.gif" alt="波普絲網印刷 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh-Hant"><strong>波普絲網印刷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pop-art/showcase/index.html?lang=zh-Hant#cover">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/halftone-dossier.gif" alt="復古半調案卷 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh-Hant"><strong>復古半調案卷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/halftone-dossier/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/art-collage.gif" alt="藝術拼貼 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh-Hant"><strong>藝術拼貼 · 紙上長卷</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-collage/showcase/index.html?lang=zh-Hant#film">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/vintage-collage.gif" alt="復古版畫拼貼 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh-Hant"><strong>復古版畫拼貼</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/vintage-collage/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 動態圖形與字型

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh-Hant#films"><img src="docs/readme/motion/art-deco.gif" alt="裝飾藝術 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh-Hant"><strong>裝飾藝術</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/art-deco/showcase/index.html?lang=zh-Hant#films">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/spy-titles.gif" alt="剪紙諜影片頭 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh-Hant"><strong>剪紙諜影片頭</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/spy-titles/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh-Hant#journey"><img src="docs/readme/motion/pictogram-motion.gif" alt="象形運動圖形 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh-Hant#journey"><strong>象形運動圖形</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pictogram-motion/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/bauhaus-shapes.gif" alt="包豪斯幾何 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh-Hant"><strong>包豪斯幾何</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/bauhaus-shapes/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/silhouette-rhythm.gif" alt="剪影律動 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh-Hant"><strong>剪影律動</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/silhouette-rhythm/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/scale-zoom.gif" alt="扁平尺度漫遊 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh-Hant"><strong>扁平尺度漫遊</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scale-zoom/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 工程圖解

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/blueprint.gif" alt="藍曬製圖室 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh-Hant"><strong>藍曬製圖室</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/blueprint/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/line-cutaway.gif" alt="線稿剖面 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh-Hant"><strong>線稿剖面</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-cutaway/showcase/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/exploded-teardown.gif" alt="爆炸拆解 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh-Hant"><strong>爆炸拆解</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/exploded-teardown/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/precise-mechanism.gif" alt="分色機械圖譜 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh-Hant"><strong>分色機械圖譜</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/precise-mechanism/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/foldout-manual.gif" alt="摺頁裝配說明書 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh-Hant"><strong>摺頁裝配說明書</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/foldout-manual/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/pen-plotter.gif" alt="燈下繪圖儀 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh-Hant"><strong>燈下繪圖儀</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pen-plotter/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/assembly-line-diagram.gif" alt="剖面工廠劇場 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh-Hant"><strong>剖面工廠劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/assembly-line-diagram/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=zh-Hant"><img src="docs/readme/frames/copper-signal.jpg" alt="銅跡訊號 — 影片截圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=zh-Hant"><strong>銅跡訊號</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/copper-signal/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 卡通與漫畫

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/midcentury-cartoon.gif" alt="50 年代平塗卡通 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh-Hant"><strong>50 年代平塗卡通</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/midcentury-cartoon/showcase/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/rubber-hose.gif" alt="橡皮管動畫小劇場 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh-Hant"><strong>橡皮管動畫小劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/rubber-hose/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/night-shift-cels.gif" alt="夜班賽璐璐 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh-Hant"><strong>夜班賽璐璐</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/night-shift-cels/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/scifi-sitcom.gif" alt="科幻情景喜劇卡通 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh-Hant"><strong>科幻情景喜劇卡通</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scifi-sitcom/showcase/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh-Hant#reel"><img src="docs/readme/motion/manga-panels.gif" alt="黑白漫畫分格 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh-Hant"><strong>黑白漫畫分格</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/manga-panels/showcase/index.html?lang=zh-Hant#reel">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/comic-history.gif" alt="銅釘地圖漫畫劇場 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh-Hant"><strong>銅釘地圖漫畫劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/comic-history/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 遊戲畫風

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/pixel-rpg.gif" alt="畫素卡帶劇場 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=zh-Hant"><strong>畫素卡帶劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/pixel-rpg/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/microgame.gif" alt="極速微遊戲 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh-Hant"><strong>極速微遊戲 · 午夜烘焙坊</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/microgame/showcase/index.html?lang=zh-Hant#films">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/score-track.gif" alt="樂譜軌道 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh-Hant"><strong>樂譜軌道</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/score-track/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/one-bit-inquiry.gif" alt="雙色探案 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh-Hant"><strong>雙色探案</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/one-bit-inquiry/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 膠片與光學效果

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/scratch-film.gif" alt="膠片直刻 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh-Hant"><strong>膠片直刻</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/scratch-film/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/double-exposure.gif" alt="銀鹽雙重曝光 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh-Hant"><strong>銀鹽雙重曝光</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/double-exposure/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=zh-Hant"><img src="docs/readme/frames/neon-tubes.jpg" alt="雨街霓虹 — 影片截圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=zh-Hant"><strong>雨街霓虹</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/neon-tubes/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 螢幕與介面

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/dark-keynote.gif" alt="暗夜軟體釋出 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh-Hant"><strong>暗夜軟體釋出</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/desktop-pixel.gif" alt="畫素桌面劇場 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh-Hant"><strong>畫素桌面劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/desktop-pixel/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/hologram-hud.gif" alt="科幻全息 HUD — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh-Hant"><strong>科幻全息 HUD</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/hologram-hud/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 微縮模型與紙藝舞臺

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/workbench-clay.gif" alt="工作臺黏土定格 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh-Hant"><strong>工作臺黏土定格</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/workbench-clay/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/popup-storybook.gif" alt="紙藝立體書 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh-Hant"><strong>紙藝立體書</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/popup-storybook/showcase/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/sunlit-relay.gif" alt="日光紙卡接力 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh-Hant"><strong>日光紙卡接力</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/sunlit-relay/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 科學成像與測繪

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/satellite-briefing.gif" alt="衛星影像／地理簡報 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh-Hant"><strong>衛星影像／地理簡報</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/satellite-briefing/showcase/index.html?lang=zh-Hant">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh-Hant#films"><img src="docs/readme/motion/lidar-survey.gif" alt="點雲測繪 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh-Hant"><strong>點雲測繪</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/lidar-survey/showcase/index.html?lang=zh-Hant#films">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/molecular-stage.gif" alt="分子劇場 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh-Hant"><strong>分子劇場</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/molecular-stage/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh-Hant"><img src="docs/readme/frames/phosphor-scope.jpg" alt="熒光示波器 — 影片截圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh-Hant"><strong>熒光示波器</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/phosphor-scope/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

### 資料與地圖

<table>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh-Hant#films"><img src="docs/readme/motion/line-chart-comedy.gif" alt="動態折線圖喜劇 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh-Hant"><strong>動態折線圖喜劇</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/line-chart-comedy/showcase/index.html?lang=zh-Hant#films">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/isometric-route.gif" alt="等距路線圖 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh-Hant"><strong>等距路線圖</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/isometric-route/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/iso-infographic.gif" alt="等距資訊圖 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh-Hant"><strong>等距資訊圖</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/iso-infographic/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh-Hant#screening"><img src="docs/readme/motion/prismatic-atlas.gif" alt="稜彩圖譜 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh-Hant"><strong>稜彩圖譜</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/prismatic-atlas/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
<td width="33%" valign="top">
<a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=zh-Hant"><img src="docs/readme/motion/streamline-atlas.gif" alt="流線圖志 — 樣片動圖" width="240"></a><br>
<a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=zh-Hant"><strong>流線圖志</strong></a>
<br><sub><a href="https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=zh-Hant#screening">播放樣片</a></sub>
</td>
</tr>
</table>

<!-- style-atlas:end -->

## 你會拿到什麼

每次做片，Agent 都會在倉庫外部新建一個互不干擾的工程目錄（預設放在 `../codex-film-studio-projects/<專案名>`），既不會弄髒風格庫，也方便你隨時單獨備份或二改。

| 交付內容 | 說明 |
|---|---|
| **高畫質成片** | `MP4`（1080p H.264），配好人聲旁白、內嵌字幕、背景音樂與動作音效 |
| **獨立字幕檔案** | 與畫面幀率嚴格同步的 `VTT` / `SRT` 字幕檔案 |
| **可編輯原始碼工程** | 包含時間軸配置 `content/production.json`、場景繪製程式碼 `src/scene.mjs`、字型與分軌音訊 |
| **開箱即用的工程命令** | 內建 `npm run doctor`（查環境）、`check`、`preview`（快速渲小樣）、`build`、`verify`、`serve` |
| **質檢與審片工具** | 抽幀指令碼、縮圖聯絡表、角色臉部一致性比對，以及成片完整解碼校驗 |

## 環境要求

| 工具 | 用途 |
|---|---|
| **macOS 或 Linux**（Windows 請用 WSL2） | 執行構建指令碼、瀏覽器/Canvas 渲染及語音工具 |
| **Python 3.11+**（含 `venv` 與 `pip`） | 建立工程、排程構建流水線、語音合成輔助與成片校驗 |
| **Node.js 22+**（推薦 24）與 `npm` | 執行各風格的 Canvas / Three.js 畫面渲染器 |
| **FFmpeg 與 FFprobe** | 音軌混音、BT.709 色彩準確壓制、抽幀質檢與解碼驗證 |

你可以匯入自己的 WAV 錄音，也可以指定常用的 TTS 工具產生配音。倉庫隨附的 Edge TTS 工具需要連網，無需個人 API 金鑰。鏡頭和字幕按最終配音的實際時長編排。

<details>
<summary><b>手動執行參考：在本地重現白板講解樣片</b></summary>

平時這些命令都由 Agent 自動代勞；如果你想自己動手體驗，也可以在倉庫根目錄跑一遍官方白板樣片：

```bash
python3 scripts/fetch_demo.py --edition short
cd styles/whiteboard/studio
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 先渲一段 8 秒畫面小樣，再完整合成含配音、配樂和馬克筆音效的 3 分鐘成片
node scripts/render.mjs --start 0 --end 8 --width 960 --out media/preview.mp4
.venv/bin/python scripts/build.py --skip-atlases
python3 scripts/serve.py
```

瀏覽器開啟 `http://127.0.0.1:8246/` 即可預覽，完整成片輸出在 `styles/whiteboard/studio/media/does-ai-help-you-learn-3min.mp4`。（如果想連長版樣片一起跑，給 `fetch_demo.py` 傳 `--edition all`，構建時加 `--edition long` 即可。）

</details>

<details>
<summary><b>倉庫目錄結構與貢獻指南</b></summary>

```text
codex-film-studio/
├── AGENTS.md                # 給程式設計 Agent 看的核心工作守則
├── DIRECTOR.md              # 敘事節奏、鏡頭設計與導演方法論
├── TECHNIQUE.md             # 渲染管線、時間軸同步與技術規範
├── styles.json              # 風格登錄檔與能力清單
├── styles/<id>/             # 各風格的獨立目錄（含 STYLE.md、空白模板 starter/、展示頁 showcase/）
├── methods/                 # 跨風格通用方法（配音、擬音、連續性檢查、多畫幅、樣片復現等）
├── runtime/                 # 通用構建器、混音壓制、字幕生成與校驗執行時
├── scripts/                 # 建立新片（new_film.py）、外掛打包、目錄同步與自動化測試
├── catalog/                 # 線上片庫門戶與風格檢索前端資源
└── .agents/skills/          # Agent 技能入口（codex-film 主技能及單風格獨立技能）
```

歡迎往庫裡貢獻新風格！請把可複用的視覺規則、空白工程模板和通用工具放進 `styles/<id>/`，在 `styles.json` 註冊後執行 `python3 scripts/update_style_index.py` 同步中英文目錄。具體某支片子的文案、人物肖像和成片檔案請留在外部工程，不要提交進風格庫。詳見 [CONTRIBUTING.md](CONTRIBUTING.md) 與 [展示頁部署說明](docs/pages.md)。

</details>

## 音訊、素材與樣片復刻說明

- **輕量級 Git 倉庫**：Git 裡只放原始碼、開源字型和輕量樂器取樣；體積較大的樣片影片、配音 WAV 和時間軸資料放在帶 SHA-256 校驗的 GitHub Release 中，克隆倉庫不會拉取大體積影片。
- **實事求是的樣片復刻**：一模一樣地復刻某支樣片，前提是有它的原始分鏡程式碼和輸入素材。白板講解樣片可直接透過 `scripts/fetch_demo.py` 拉取公開素材重建；其他風格則需要對應的外部源工程包（`--replay-bundle`）。詳見[復現說明](methods/reproduction.md#portable-archives-and-acquisition)。
- **真實人物肖像**：風格庫不內建任何真人的臉部資產。如果新片裡要畫特定真實人物，請在你的外部工程裡單獨提供人物參考圖。

## 開源許可與致謝

- **程式碼、文件與網頁版式**：[MIT 許可證](LICENSE)
- **原創樣片與影片劇照**：[CC BY 4.0 許可證](MEDIA-LICENSE.md)
- **第三方素材**：隨附字型、樂器取樣、歷史檔案影像及衛星底圖保留各自原有的許可證與署名要求，詳見[劇照素材來源](docs/readme/README.md#frame-sources)、[白板樣片署名](styles/whiteboard/studio/CREDITS.md)與 [README 插圖說明](docs/readme/README.md)。

本專案由 **[LeoGuoLabs](https://x.com/LeoGuoLabs)** 使用 OpenAI Codex 構建。視覺風格庫的組織形式受到 [@lemomo_ai](https://x.com/lemomo_ai) 的 **[LemoLab / lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)** 啟發，特此致謝。

## Star 趨勢

<a href="https://www.star-history.com/#leoguolabs/codex-film-studio&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=leoguolabs/codex-film-studio&type=Date" />
  </picture>
</a>
