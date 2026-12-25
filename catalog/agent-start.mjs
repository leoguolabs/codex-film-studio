// A shared, prompt-first entry point. Production commands belong to the Agent.
const REPO = 'https://github.com/leoguolabs/codex-film-studio';
const HTML_LANG = { en: 'en', zh: 'zh-CN', 'zh-Hant': 'zh-Hant', ja: 'ja', hi: 'hi' };

function detectLanguage() {
  const docLang = (document.documentElement.lang || '').toLowerCase();
  if (/^zh-(?:hant|tw|hk|mo)/.test(docLang)) return 'zh-Hant';
  if (docLang.startsWith('zh')) return 'zh';
  if (docLang.startsWith('ja')) return 'ja';
  if (docLang.startsWith('hi')) return 'hi';
  if (docLang.startsWith('en')) {
    const query = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (query.startsWith('zh')) return 'zh';
    if (query.startsWith('ja')) return 'ja';
    if (query.startsWith('hi')) return 'hi';
    return 'en';
  }
  const query = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
  if (query.startsWith('zh')) return 'zh';
  if (query.startsWith('ja')) return 'ja';
  if (query.startsWith('hi')) return 'hi';
  return 'en';
}

export function filmPrompt(style, language = 'en', mode = 'new') {
  if (mode === 'replay') {
    if (language === 'zh-Hant') {
      return `請原樣復刻 Codex Film Studio 的 ${style} 風格頁上展示的影片。請你查詢可用的原始工程、素材和配音，建立獨立製作專案，完成環境準備、渲染與檢查，交付 MP4 和可編輯工程。如果缺少源工程或素材，請明確告訴我缺什麼；不要用新編內容代替原片。`;
    }
    if (language === 'zh') {
      return `请原样复刻 Codex Film Studio 的 ${style} 风格页上展示的影片。请你查找可用的原始工程、素材和配音，创建独立制作项目，完成环境准备、渲染与检查，交付 MP4 和可编辑工程。如果缺少源工程或素材，请明确告诉我缺什么；不要用新编内容代替原片。`;
    }
    if (language === 'ja') {
      return `Codex Film Studio の ${style} ページで上映している作品を忠実に再現してください。利用可能な元のプロジェクト、素材、収録済み音声を確認し、独立した制作プロジェクトを作成して環境構築、レンダリング、検証を行い、MP4 と編集可能なプロジェクトを納品してください。元のソースや素材が不足している場合は、別の内容に差し替えず、何が足りないかを具体的に教えてください。`;
    }
    if (language === 'hi') {
      return `Codex Film Studio में ${style} के पेज पर दिखाई गई फ़िल्म हूबहू दोबारा बनाएँ। उपलब्ध मूल प्रोजेक्ट, एसेट्स और रिकॉर्ड किए गए ऑडियो की जाँच करें, एक स्वतंत्र प्रोडक्शन प्रोजेक्ट बनाएँ, वातावरण तैयार करें, रेंडर व समीक्षा करें, और फिर MP4 व संपादन-योग्य प्रोजेक्ट दें। यदि मूल स्रोत या एसेट्स उपलब्ध न हों, तो नई कहानी से बदलने के बजाय स्पष्ट बताएँ कि क्या आवश्यक है।`;
    }
    return `Recreate the film featured on the ${style} page of Codex Film Studio. Find the available original project, assets and recorded audio, create an independent production, prepare the environment, render and review it, then deliver an MP4 and editable project. If original sources or assets are missing, list exactly what is needed and keep the original story.`;
  }
  if (language === 'zh-Hant') {
    return `請用 Codex Film Studio 的 ${style} 風格，為[目標觀眾]製作一部關於[主題]的[時長]影片，使用[語言]配音和字幕。請先閱讀倉庫中的 AGENTS.md 和對應風格的 STYLE.md，自動建立獨立專案、準備環境，完成指令碼、畫面、動畫與聲音。檢查最終畫面、運動和音軌，修復發現的問題，交付 1080p MP4 和可編輯工程，並說明實際檢查範圍。`;
  }
  if (language === 'zh') {
    return `请用 Codex Film Studio 的 ${style} 风格，为[目标观众]制作一部关于[主题]的[时长]视频，使用[语言]配音和字幕。请先阅读仓库中的 AGENTS.md 和对应风格的 STYLE.md，自动创建独立项目、准备环境，完成脚本、画面、动画与声音。检查最终画面、运动和音轨，修复发现的问题，交付 1080p MP4 和可编辑工程，并说明实际检查范围。`;
  }
  if (language === 'ja') {
    return `Codex Film Studio の ${style} スタイルを使って、[対象視聴者]向けに[テーマ]についての[長さ]の映像を、[言語]のナレーションと字幕付きで制作してください。リポジトリの AGENTS.md と選択したスタイルの STYLE.md を読み、独立したプロジェクトの作成と環境準備を自動で行い、脚本、ビジュアル、アニメーション、音響を仕上げてください。最終的な画面、動き、音声を確認して問題があれば修正し、1080p MP4 と編集可能なプロジェクト、および実際の確認範囲の報告を納品してください。`;
  }
  if (language === 'hi') {
    return `Codex Film Studio की ${style} शैली का उपयोग करके [लक्षित दर्शक] के लिए [विषय] पर [अवधि] की फ़िल्म बनाएँ, जिसमें [भाषा] में नैरेशन और सबटाइटल हों। रिपॉज़िटरी में AGENTS.md और चुनी हुई शैली की STYLE.md पढ़ें, स्वतंत्र प्रोजेक्ट बनाएँ, वातावरण तैयार करें, और स्क्रिप्ट, विज़ुअल, एनिमेशन तथा ध्वनि तैयार करें। अंतिम फ़्रेम, गति और ऑडियो की जाँच करके समस्याओं को सुधारें, तथा वास्तविक समीक्षा रिपोर्ट के साथ 1080p MP4 और संपादन-योग्य प्रोजेक्ट प्रदान करें।`;
  }
  return `Use the ${style} style in Codex Film Studio to make a [duration] film about [subject] for [audience], with narration and captions in [language]. Read AGENTS.md and the selected style’s STYLE.md in the repository, create an independent project, prepare the environment, and produce the script, visuals, animation and sound. Review the final pictures, motion and audio, fix observed problems, and deliver a 1080p MP4 with the editable project and a report of what you checked.`;
}

const text = {
  en: {
    eyebrow: 'YOUR IDEA → YOUR FILM', title: 'Start with a conversation.',
    intro: 'Open the cloned repository in Codex or your coding Agent. Paste a prompt below and replace the brackets with your idea. Your Agent handles project setup and production.',
    new: 'Make a new film', replay: 'Recreate a sample', copy: 'Copy prompt',
    copying: 'Copying…', copied: 'Prompt copied. Paste it into your Agent.', failed: 'Text selected. Use your device’s Copy action.', manual: 'Copy is unavailable here. Select the prompt text and use your device’s Copy action.', setupCopy: 'Copy setup prompt',
    note: 'For an exact recreation, the Agent checks for the original source project and assets. A film download alone may not include them.',
    setup: 'Haven’t cloned the studio yet?',
    setupPrompt: `Clone ${REPO}.git into a new folder without overwriting existing files. Read AGENTS.md and the codex-film skill, then help me make a film from my brief. Handle the setup and commands yourself.`,
    next: 'Describe your idea → Let the Agent produce it → Review the film and ask for changes.',
    modeLabel: 'Film request', languageLabel: 'Language',
  },
  zh: {
    eyebrow: '从想法，到影片', title: '说出想法，就能开始。',
    intro: '在 Codex 或你使用的编程 Agent 中打开已克隆的仓库。复制下面的提示词，把方括号换成你的想法；项目创建、环境准备与制作由 Agent 完成。',
    new: '用这个风格做新片', replay: '复刻原样片', copy: '复制提示词',
    copying: '正在复制…', copied: '提示词已复制，粘贴给 Agent 即可。', failed: '文字已选中，请使用设备的复制功能。', manual: '这里无法自动复制，请选中提示词文字并使用设备的复制功能。', setupCopy: '复制环境准备提示词',
    note: '原样复刻时，Agent 会先检查原始工程和素材是否齐全。成片下载包可能不包含这些内容。',
    setup: '还没有克隆工作室？',
    setupPrompt: `请将 ${REPO}.git 克隆到新的文件夹，不覆盖已有文件。读取 AGENTS.md 和 codex-film 技能，然后根据我的创作要求制作影片。环境准备和命令执行请你完成。`,
    next: '说出想法 → Agent 完成制作 → 看成片，再提出修改。',
    modeLabel: '创作方式', languageLabel: '语言',
  },
  'zh-Hant': {
    eyebrow: '從想法，到影片', title: '說出想法，就能開始。',
    intro: '在 Codex 或你使用的程式設計 Agent 中開啟已克隆的倉庫。複製下面的提示詞，把方括號換成你的想法；專案建立、環境準備與製作由 Agent 完成。',
    new: '用這個風格做新片', replay: '復刻原樣片', copy: '複製提示詞',
    copying: '正在複製…', copied: '提示詞已複製，貼上給 Agent 即可。', failed: '文字已選中，請使用裝置的複製功能。', manual: '這裡無法自動複製，請選中提示詞文字並使用裝置的複製功能。', setupCopy: '複製環境準備提示詞',
    note: '原樣復刻時，Agent 會先檢查原始工程和素材是否齊全。成片下載包可能不包含這些內容。',
    setup: '還沒有克隆工作室？',
    setupPrompt: `請將 ${REPO}.git 克隆到新的資料夾，不覆蓋已有檔案。讀取 AGENTS.md 和 codex-film 技能，然後根據我的創作要求製作影片。環境準備和命令執行請你完成。`,
    next: '說出想法 → Agent 完成製作 → 看成片，再提出修改。',
    modeLabel: '創作方式', languageLabel: '語言',
  },
  ja: {
    eyebrow: 'アイデアから映像へ', title: '対話から始めましょう。',
    intro: 'クローンしたリポジトリを Codex またはお使いのコーディング Agent で開きます。下のプロンプトを貼り付け、角括弧をあなたの企画に書き換えてください。プロジェクトの準備と制作は Agent が行います。',
    new: 'このスタイルで新作を作る', replay: 'サンプルを再現する', copy: 'プロンプトをコピー',
    copying: 'コピー中…', copied: 'プロンプトをコピーしました。Agent に貼り付けてください。', failed: 'テキストを選択しました。端末のコピー機能を使ってください。', manual: 'ここでは自動コピーできません。プロンプトを選択してコピーしてください。', setupCopy: 'セットアップ用プロンプトをコピー',
    note: '忠実な再現を行う際、Agent は元のソースプロジェクトと素材の有無を先に確認します。MP4 のダウンロードだけでは含まれない場合があります。',
    setup: 'まだスタジオをクローンしていませんか？',
    setupPrompt: `${REPO}.git を既存ファイルを上書きせずに新しいフォルダへクローンしてください。AGENTS.md と codex-film スキルを読み、私の企画メモから映像制作を手伝ってください。環境構築とコマンド実行はすべて自動で行ってください。`,
    next: 'アイデアを伝える → Agent が制作 → 映像を確認して修正を指示する。',
    modeLabel: '制作モード', languageLabel: '言語',
  },
  hi: {
    eyebrow: 'आपका विचार → आपकी फ़िल्म', title: 'बातचीत से शुरुआत करें।',
    intro: 'क्लोन किए गए रिपॉज़िटरी को Codex या अपने कोडिंग Agent में खोलें। नीचे दिया गया प्रॉम्प्ट पेस्ट करें और ब्रैकेट के स्थान पर अपना विचार लिखें। प्रोजेक्ट सेटअप और निर्माण आपका Agent संभालेगा।',
    new: 'नई फ़िल्म बनाएँ', replay: 'सैंपल रीक्रिएट करें', copy: 'प्रॉम्प्ट कॉपी करें',
    copying: 'कॉपी हो रहा है…', copied: 'प्रॉम्प्ट कॉपी हो गया। इसे अपने Agent में पेस्ट करें।', failed: 'टेक्स्ट चुना गया है। अपने डिवाइस की Copy सुविधा का उपयोग करें।', manual: 'यहाँ स्वतः कॉपी उपलब्ध नहीं है। प्रॉम्प्ट टेक्स्ट चुनें और कॉपी करें।', setupCopy: 'सेटअप प्रॉम्प्ट कॉपी करें',
    note: 'हूबहू रीक्रिएशन के लिए Agent पहले मूल सोर्स प्रोजेक्ट और एसेट्स की उपलब्धता जाँचता है। केवल फ़िल्म डाउनलोड में वे शामिल नहीं हो सकते।',
    setup: 'क्या अभी तक स्टूडियो क्लोन नहीं किया है?',
    setupPrompt: `मौजूदा फ़ाइलों को ओवरराइट किए बिना ${REPO}.git को एक नए फ़ोल्डर में क्लोन करें। AGENTS.md और codex-film स्किल पढ़ें, फिर मेरे ब्रीफ़ के आधार पर फ़िल्म बनाने में मदद करें। सेटअप और कमांड स्वयं संभालें।`,
    next: 'अपना विचार बताएँ → Agent को निर्माण करने दें → फ़िल्म देखें और बदलाव बताएँ।',
    modeLabel: 'फ़िल्म अनुरोध', languageLabel: 'भाषा',
  },
};

const css = `
  :host { display:block; min-width:0; color:inherit; font:inherit; }
  * { box-sizing:border-box; }
  .panel { padding:clamp(20px,3vw,36px); border:1px solid currentColor; border-radius:3px; }
  .top { display:flex; justify-content:space-between; gap:16px; align-items:center; flex-wrap:wrap; }
  .eyebrow { margin:0; font-size:11px; letter-spacing:.13em; font-weight:700; }
  h3 { margin:16px 0 12px; font:inherit; font-size:clamp(24px,3vw,36px); line-height:1.2; }
  p { line-height:1.7; margin:0 0 20px; }
  .modes { display:flex; flex-wrap:wrap; gap:8px; margin:24px 0 18px; }
  button, summary { font:inherit; cursor:pointer; color:inherit; }
  button { min-height:44px; border:1px solid currentColor; background:transparent; padding:10px 15px; border-radius:2px; }
  button[aria-pressed=true] { background:color-mix(in srgb,currentColor 12%,transparent); box-shadow:inset 0 -3px currentColor; }
  button:disabled { cursor:wait; opacity:.7; }
  button:hover { background:color-mix(in srgb,currentColor 8%,transparent); }
  :focus-visible { outline:2px solid currentColor; outline-offset:4px; }
  blockquote { margin:0 0 20px; padding:0 0 0 18px; border-left:3px solid currentColor; font:inherit; font-size:16px; line-height:1.8; overflow-wrap:anywhere; white-space:pre-wrap; user-select:text; }
  .note, .status, .next, details { font-size:13px; line-height:1.6; }
  .note { margin:0 0 18px; }
  .status { min-height:1.6em; margin:10px 0; }
  .next { margin:20px 0 0; padding-top:18px; border-top:1px solid currentColor; }
  details { margin-top:12px; }
  summary { min-height:44px; padding:10px 0; }
  details blockquote { margin-top:12px; font-size:14px; }
  .languages { display:flex; flex-wrap:wrap; gap:6px; }
  .languages button { padding:6px 8px; font-size:12px; }
  :host([compact]) .panel { padding:20px; }
  :host-context(.studio-create) .panel { padding:18px 0 0; border:0; }
  :host([compact]) h3, :host([compact]) .eyebrow, :host([compact]) .next { display:none; }
  @media(max-width:480px) { .top { align-items:flex-start; } .modes button { flex:1; } }
`;

class FilmAgentStart extends HTMLElement {
  static observedAttributes = ['style-id'];
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.mode = 'new';
  }
  connectedCallback() {
    this.render();
    this.observer = new MutationObserver(() => this.render());
    this.observer.observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  }
  disconnectedCallback() { this.observer?.disconnect(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const language = this.language ?? detectLanguage();
    const words = text[language] ?? text.en;
    const style = this.getAttribute('style-id') || 'midcentury-cartoon';
    const root = this.shadowRoot;
    const setupOpen = root.querySelector('details')?.open ?? false;
    const renderVersion = this.renderVersion = (this.renderVersion ?? 0) + 1;
    root.innerHTML = `<style>${css}</style><div class="panel" lang="${HTML_LANG[language] ?? 'en'}">
      <div class="top"><p class="eyebrow">${words.eyebrow}</p>${this.hasAttribute('language-controls') ? `<div class="languages" role="group" aria-label="${words.languageLabel}"><button type="button" data-language="en">EN</button><button type="button" data-language="zh">简体中文</button><button type="button" data-language="zh-Hant">繁體中文</button><button type="button" data-language="ja">日本語</button><button type="button" data-language="hi">हिन्दी</button></div>` : ''}</div>
      <h3>${words.title}</h3><p>${words.intro}</p>
      <div class="modes" role="group" aria-label="${words.modeLabel}"><button type="button" data-mode="new">${words.new}</button><button type="button" data-mode="replay">${words.replay}</button></div>
      <blockquote class="film-prompt" tabindex="0"></blockquote>
      <p class="note" ${this.mode === 'replay' ? '' : 'hidden'}>${words.note}</p>
      <button class="copy-prompt" type="button">${words.copy}</button><p class="status" id="prompt-status" role="status" aria-live="polite" aria-atomic="true"></p>
      <details ${setupOpen ? 'open' : ''}><summary>${words.setup}</summary><blockquote class="setup-prompt" tabindex="0"></blockquote><button class="copy-setup" type="button">${words.setupCopy}</button><p class="status" id="setup-status" role="status" aria-live="polite" aria-atomic="true"></p></details>
      <p class="next">${words.next}</p></div>`;
    root.querySelector('.film-prompt').textContent = filmPrompt(style, language, this.mode);
    root.querySelector('.setup-prompt').textContent = words.setupPrompt;
    for (const button of root.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === this.mode));
      button.onclick = () => { this.mode = button.dataset.mode; this.render(); this.shadowRoot.querySelector(`[data-mode="${this.mode}"]`).focus(); };
    }
    for (const button of root.querySelectorAll('[data-language]')) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
      button.onclick = () => { this.language = button.dataset.language; this.render(); this.shadowRoot.querySelector(`[data-language="${this.language}"]`).focus(); };
    }
    const copy = async (selector, button, statusSelector) => {
      const source = root.querySelector(selector), status = root.querySelector(statusSelector);
      button.disabled = true;
      status.textContent = words.copying;
      try {
        await navigator.clipboard.writeText(source.textContent);
        if (this.renderVersion === renderVersion) status.textContent = words.copied;
      } catch {
        if (this.renderVersion !== renderVersion) return;
        // Move keyboard focus to the selected text so the next Copy command acts on it.
        source.focus();
        try {
          const range = document.createRange(); range.selectNodeContents(source);
          const selection = root.getSelection?.() ?? window.getSelection();
          selection.removeAllRanges(); selection.addRange(range);
          status.textContent = selection.toString() ? words.failed : words.manual;
        } catch { status.textContent = words.manual; }
      } finally { button.disabled = false; }
    };
    root.querySelector('.copy-prompt').onclick = event => copy('.film-prompt', event.currentTarget, '#prompt-status');
    root.querySelector('.copy-setup').onclick = event => copy('.setup-prompt', event.currentTarget, '#setup-status');
  }
}
customElements.define('film-agent-start', FilmAgentStart);
