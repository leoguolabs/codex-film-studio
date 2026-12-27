# Search discovery plan

Use the Search Console URL-prefix property for the live site as the measurement source. The intent examples below are hypotheses, not verified search volumes or rankings. Review real queries and pages before expanding them. Google results and generative answers cannot be guaranteed.

| Searcher task | Existing destination or action | Evidence to track |
| --- | --- | --- |
| Make a film or video with Codex | [Whiteboard walkthrough with a reusable prompt](https://codexfilmstudio.top/guides/make-a-film-with-codex/) in five languages | Impressions, clicks and indexed status for each language |
| Resync a subtitle file after trimming | [SRT and WebVTT time shifter](https://codexfilmstudio.top/tools/srt-subtitle-retimer/) and the editing guide | Indexed editions, relevant queries and combined editing-guide and tool clicks |
| Watch a particular film or find a line | Single-film watch pages for Whiteboard and Line Cutaway | Video indexing, clicks to the exhibit and watch page together, accessible media and verified chapter times |
| Make a whiteboard explainer | Whiteboard style guide and public-input case | Query and landing page impressions; indexed canonical |
| Choose a visual style | [Style selection guide](https://codexfilmstudio.top/guides/choose-a-film-style/) with subject comparisons and links to the individual style pages | Non-brand queries and landing pages by style |
| Install the film kit or plugin | Linked installation guide, actual pinned plugin version | Installation-related queries; broken-link checks |
| Add narration, captions and music | Narration and production methods linked from tutorial | Relevant query impressions; outbound method-guide visits where analytics exists |
| Rebuild a sample | Case walkthrough and per-style capability notes | Indexed case pages; queries about examples and reproduction |
| Deliver editable video projects | Tutorial and production workflow | Queries for editable project, rendering and MP4 delivery |

The selection guide reads the registered styles and their published use cases. To place a new style beside relevant alternatives, add its ID to the matching section in `catalog/style-selection.json`. Newly registered styles appear under More film styles until assigned.

## Execution and measurement

1. Check the last successful sitemap read in Search Console after deployment. Check Google-selected canonicals, page indexing and video indexing separately. A successful submission alone does not establish any of them.
2. Keep navigation and contextual links crawlable in initial HTML, with meaningful anchor text. Keep en/zh-CN reciprocal alternates and self-canonical URLs, and include only public indexable pages in the sitemap.
3. Build a weekly baseline from Search Console: dates and report delay, clicks, impressions, CTR and average position, split by query, landing page and country. Compare matched date ranges and record domain migrations or releases. Do not interpret a single impression as a stable rank or calculate growth from a zero baseline.
4. Improve pages based on observed questions and actual production evidence. Add a dedicated page only when it gives a distinct, complete answer and has a maintained source. Avoid near-duplicate keyword pages. Track [video eligibility](https://developers.google.com/search/docs/appearance/video) separately for dedicated players and for the two exhibits that only changed their media host, Bauhaus Shapes and Scale Zoom.
5. Where available, record impressions and landing pages from the property’s Google Search generative AI features report. Track the two language URLs of the style selection guide separately from the homepages and production tutorials. For AI discovery, use the same accessible pages, accurate descriptions, structured relationships and source-backed evidence. Periodically test a fixed set of non-leading questions in named products, recording date, locale, query, model/product and cited URLs. This is a small qualitative sample, not a platform-wide citation rate.
6. Share or update links only in relevant owned profiles and existing documentation. Do not fabricate mentions, reviews or outreach. Obtain explicit authorization before posting or messaging others.

Official guidance: https://developers.google.com/search/docs/fundamentals/creating-helpful-content and https://developers.google.com/search/docs/fundamentals/ai-optimization-guide . HowTo rich results are discontinued and FAQ rich results are restricted; adding markup is not a promise of a rich result.

## Video editing search demand, 30 November 2026

The following are monthly Google search estimates reported by seodata.dev from the Google Ads API. The comparisons cover 11 selected US English queries and three Taiwan queries in Traditional Chinese. Snapshot dates are the provider's individual cache dates. Close variants can overlap. Use the figures to choose which questions to answer, and measure our site's performance separately in Search Console.

| Market | Queries and estimated monthly searches | Snapshot | Destination |
| --- | --- | --- | --- |
| US | [video editing software](https://www.seodata.dev/keyword/video-editing-software) 201,000 · [video editor](https://www.seodata.dev/keyword/video-editor) 90,500 | Aug / Jul 2026 | Editing software guide, choice by task and source footage |
| US | [free video editing software](https://www.seodata.dev/keyword/free-video-editing-software) 27,100 · [AI video editor](https://www.seodata.dev/keyword/ai-video-editor) 22,200 · [online video editor](https://www.seodata.dev/keyword/online-video-editor) 22,200 · [video trimmer](https://api.seodata.dev/v1/keyword?q=video%20trimmer&country=us) 22,200 | May–Jul 2026 | Desktop timeline, browser trim and local agent choices in the same guide |
| US | [video editing](https://api.seodata.dev/v1/keyword?q=video%20editing&country=us) 14,800 · [add music to video](https://api.seodata.dev/v1/keyword?q=add%20music%20to%20video&country=us) 8,100 · [how to edit videos](https://api.seodata.dev/v1/keyword?q=how%20to%20edit%20videos&country=us) 5,400 · [add subtitles to video](https://api.seodata.dev/v1/keyword?q=add%20subtitles%20to%20video&country=us) and [add captions to video](https://api.seodata.dev/v1/keyword?q=add%20captions%20to%20video&country=us) 2,900 each | Jun–Oct 2026 | Practical guide to cuts, subtitles, music and exports |
| Taiwan | [影片剪輯](https://api.seodata.dev/v1/keyword?q=影片剪輯&country=tw) 18,100 · [影片剪輯軟體](https://api.seodata.dev/v1/keyword?q=影片剪輯軟體&country=tw) 2,900 · [影片加字幕](https://api.seodata.dev/v1/keyword?q=影片加字幕&country=tw) 720 | Nov 2026 | Evidence for Chinese-language editing tasks. The site serves its existing Simplified Chinese edition |

### Measuring discovery of these guides

Filter Google Search Console by the two guide paths, including their Chinese editions. Compare the first complete 28 days with the following 28 days. Record non-brand query impressions and clicks for software selection, subtitles and music. Use the existing site as a separate comparison for brand demand.

For AI search, check the host-level robots.txt and fetch each guide as initial HTML. The [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots) identifies OAI-SearchBot as the search crawler. The [Perplexity crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) identifies PerplexityBot. Also check response headers for indexing and snippet restrictions. A request made from a testing machine can verify server behavior from that machine. A dated answer with a linked source is evidence of a citation for that particular query.

Repeat these unbranded questions in ChatGPT Search and Perplexity with the same language and country. Record the date, linked destination and whether the answer cites a guide, a sample or another domain.

- Which video editing software should I use to turn a narrated horizontal explainer into an editable vertical version?
- How do I retime subtitles when I trim the start of a video?
- 剪掉片头后，怎么让字幕和旁白重新对齐？
