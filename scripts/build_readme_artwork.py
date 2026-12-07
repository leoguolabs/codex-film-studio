#!/usr/bin/env python3
"""Build multilingual README artwork from the retained, decoded film frames.

Requires Pillow and Latin/CJK/Devanagari fonts. Source films are not needed for
this step; the full-frame JPEGs and their source identities live in
docs/readme/frames.json.
"""
import argparse
import io
import json
import os
from pathlib import Path
import shutil
import subprocess

from PIL import Image, ImageDraw, ImageFont, features
from traditional_chinese import LANGUAGE, traditional_copy

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'docs/readme'
PAPER, INK, MUTED, GOLD = '#f5f0e4', '#202a28', '#a7b0a5', '#dba16a'

COVER_COPY = {
    'en': {
        'library': 'THE STYLE LIBRARY',
        'eyebrow': 'A FIELD GUIDE TO FILMS MADE WITH CODE',
        'lines': ('Stories', 'take shape.'),
        'verbs': 'DRAW / DIRECT / BUILD',
        'footer': 'ONE STORY / MANY VISUAL LANGUAGES',
    },
    'zh': {
        'library': '影片风格手册',
        'eyebrow': '用代码，赋予故事画面语言',
        'lines': ('让故事', '成为画面。'),
        'verbs': '绘画 / 导演 / 制作',
        'footer': '一个故事，多种画面语言',
    },
    'ja': {
        'library': '映像スタイル図鑑',
        'eyebrow': 'コードで物語に映像言語を授ける',
        'lines': ('物語が、', '映像になる。'),
        'verbs': '作画 / 演出 / 制作',
        'footer': 'ひとつの物語、多彩な映像言語',
    },
    'hi': {
        'library': 'फ़िल्म शैली संग्रह',
        'eyebrow': 'कोड से रची फ़िल्मों की विज़ुअल मार्गदर्शिका',
        'lines': ('कहानियाँ', 'आकार लेती हैं।'),
        'verbs': 'चित्रण / निर्देशन / निर्माण',
        'footer': 'एक कहानी, अनेक दृश्य भाषाएँ',
    },
}


def find_font(explicit, candidates, required=True):
    for candidate in ([explicit] if explicit else candidates):
        if candidate and Path(candidate).is_file():
            return str(candidate)
    if required:
        raise SystemExit('Font unavailable; supply --latin-font, --display-font and --cjk-font paths.')
    return None


def fit_font(draw, text, path, size, width, index=0):
    while size > 12:
        font = ImageFont.truetype(path, size, index=index)
        if draw.textlength(text, font=font) <= width:
            return font
        size -= 1
    return font


def preview(source, entry, ordinal, language, fonts):
    image = Image.new('RGB', (1440, 910), PAPER)
    image.paste(source, (0, 0))
    draw = ImageDraw.Draw(image)
    draw.line((0, 811, 1440, 811), fill=GOLD, width=3)
    draw.text((28, 837), f'{ordinal:02d} /', font=ImageFont.truetype(fonts['latin'], 35), fill='#77756a')
    name = entry['name_zh'] if language == 'zh' else entry['name']
    font = fit_font(draw, name, fonts['cjk'] if language == 'zh' else fonts['latin'], 40, 1080)
    draw.text((138, 832), name, font=font, fill=INK)
    label = '影片截图' if language == 'zh' else 'FILM STILL'
    draw.text((1398, 849), label, font=ImageFont.truetype(fonts['cjk'] if language == 'zh' else fonts['latin'], 22), fill='#77756a', anchor='ra')
    return image


def paste_filmstrip(image, draw, sources):
    draw.rectangle((780, 94, 1388, 375), fill='#141c1a')
    for x in range(790, 1370, 32):
        for y in (106, 355):
            draw.rectangle((x, y, x + 16, y + 8), fill=MUTED)
    # Registry order is shared with the atlas. Preserve the entire source frame.
    for index, source in enumerate(sources):
        x, y = 790 + (index % 3) * 198, 126 + (index // 3) * 112
        thumbnail = source.resize((190, 107), Image.Resampling.LANCZOS)
        image.paste(thumbnail, (x, y))


def find_node():
    explicit = shutil.which('node')
    if explicit:
        return explicit
    nvm_root = Path.home() / '.nvm/versions/node'
    if nvm_root.is_dir():
        candidates = sorted(nvm_root.glob('v*/bin/node'))
        if candidates:
            return str(candidates[-1])
    return None


def render_shaped_cover_base(language, latin_font_path):
    """Use Skia/CoreText via @napi-rs/canvas so Japanese and Devanagari shape accurately."""
    node = find_node()
    canvas_mod = ROOT / 'styles/whiteboard/studio/node_modules/@napi-rs/canvas'
    if not node or not canvas_mod.is_dir():
        return None
    copy = COVER_COPY[language]
    script = """
const { createCanvas, GlobalFonts } = require(process.env.CANVAS_MOD);
if (process.env.LATIN_FONT) {
  GlobalFonts.registerFromPath(process.env.LATIN_FONT, 'CoverLatin');
}
const lang = process.env.COVER_LANG;
const copy = JSON.parse(process.env.COVER_COPY);
const canvas = createCanvas(1440, 450);
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#202a28';
ctx.fillRect(0, 0, 1440, 450);

ctx.strokeStyle = '#53605a';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(52, 58.5);
ctx.lineTo(1388, 58.5);
ctx.moveTo(52, 402.5);
ctx.lineTo(1388, 402.5);
ctx.stroke();

const latinFamily = process.env.LATIN_FONT ? '"CoverLatin", Arial, sans-serif' : 'Arial, sans-serif';
const smallFamily = lang === 'ja'
  ? '"Hiragino Mincho ProN", "Noto Serif CJK JP", serif'
  : lang === 'hi'
    ? '"Kohinoor Devanagari", "ITF Devanagari", "Noto Sans Devanagari", sans-serif'
    : lang === 'zh'
      ? '"Songti SC", "Noto Serif CJK SC", serif'
      : latinFamily;
const displayFamily = lang === 'ja'
  ? '"Hiragino Mincho ProN", "Noto Serif CJK JP", serif'
  : lang === 'hi'
    ? '"ITF Devanagari", "Kohinoor Devanagari", "Noto Serif Devanagari", serif'
    : lang === 'zh'
      ? '"Songti SC", "Noto Serif CJK SC", serif'
      : 'Georgia, serif';

ctx.textBaseline = 'top';
ctx.fillStyle = '#c3ccc0';
ctx.font = `17px ${latinFamily}`;
ctx.textAlign = 'left';
ctx.fillText('CODEX FILM STUDIO', 54, 22);

ctx.font = `${lang === 'hi' ? 19 : 18}px ${smallFamily}`;
ctx.textAlign = 'right';
ctx.fillText(copy.library, 1388, 22);

ctx.fillStyle = '#dba16a';
ctx.textAlign = 'left';
ctx.fillText(copy.eyebrow, 54, 94);

ctx.fillStyle = '#f5f0e4';
let displaySize = lang === 'ja' ? 80 : lang === 'hi' ? 76 : lang === 'zh' ? 87 : 94;
ctx.font = `${lang === 'hi' ? '600 ' : ''}${displaySize}px ${displayFamily}`;
while (displaySize > 48 && Math.max(ctx.measureText(copy.lines[0]).width, ctx.measureText(copy.lines[1]).width) > 690) {
  displaySize -= 2;
  ctx.font = `${lang === 'hi' ? '600 ' : ''}${displaySize}px ${displayFamily}`;
}
const y0 = lang === 'hi' ? 146 : 145;
const y1 = lang === 'hi' ? 242 : 246;
ctx.fillText(copy.lines[0], 48, y0);
ctx.fillText(copy.lines[1], 48, y1);

ctx.strokeStyle = '#dba16a';
ctx.lineWidth = 4;
ctx.beginPath();
ctx.moveTo(56, 362);
ctx.lineTo(116, 362);
ctx.stroke();

ctx.fillStyle = '#c3ccc0';
ctx.font = `${lang === 'hi' ? 19 : 18}px ${smallFamily}`;
ctx.fillText(copy.verbs, 135, 349);

ctx.fillStyle = '#a7b0a5';
ctx.fillText(copy.footer, 54, 414);

ctx.font = `16px ${latinFamily}`;
ctx.textAlign = 'right';
ctx.fillText('LEOGUOLABS', 1388, 416);

process.stdout.write(canvas.toBuffer('image/png'));
"""
    env = {
        **os.environ,
        'CANVAS_MOD': str(canvas_mod),
        'LATIN_FONT': latin_font_path or '',
        'COVER_LANG': language,
        'COVER_COPY': json.dumps(copy, ensure_ascii=False),
    }
    raw = subprocess.check_output([node, '-e', script], env=env)
    return Image.open(io.BytesIO(raw)).convert('RGB')


def cover(sources, language, fonts):
    if language in ('ja', 'hi'):
        shaped = render_shaped_cover_base(language, fonts.get('latin'))
        if shaped is not None:
            en_cover = ART / 'cover-en.png'
            if en_cover.is_file():
                with Image.open(en_cover) as ref:
                    ref_rgb = ref.convert('RGB')
                shaped.paste(ref_rgb.crop((0, 0, 700, 62)), (0, 0))
                shaped.paste(ref_rgb.crop((775, 90, 1400, 382)), (775, 90))
                shaped.paste(ref_rgb.crop((1180, 400, 1440, 450)), (1180, 400))
            else:
                draw = ImageDraw.Draw(shaped)
                paste_filmstrip(shaped, draw, sources)
            return shaped
        if language == 'hi' and not features.check('raqm'):
            raise SystemExit('Hindi cover shaping requires @napi-rs/canvas or Pillow built with libraqm.')

    copy = traditional_copy(COVER_COPY['zh']) if language == LANGUAGE else COVER_COPY[language]
    image = Image.new('RGB', (1440, 450), INK)
    draw = ImageDraw.Draw(image)
    font_key = {'en': 'latin', 'zh': 'cjk', LANGUAGE: 'cjk', 'ja': 'ja', 'hi': 'hi'}[language]
    small_path = fonts.get(font_key) or fonts['cjk']
    disp_path = fonts['display'] if language == 'en' else small_path
    cjk_index = {'Songti.ttc': 2, 'NotoSerifCJK-Regular.ttc': 3}.get(Path(small_path).name, 0)
    index = cjk_index if language == LANGUAGE else 0
    small = ImageFont.truetype(small_path, 18, index=index)
    draw.line((52, 58, 1388, 58), fill='#53605a')
    draw.text((54, 22), 'CODEX FILM STUDIO', font=ImageFont.truetype(fonts['latin'], 17), fill='#c3ccc0')
    draw.text((1388, 22), copy['library'], font=small, fill='#c3ccc0', anchor='ra')
    draw.text((54, 94), copy['eyebrow'], font=small, fill=GOLD)
    display_size = 94 if language == 'en' else 80 if language in ('ja', 'hi') else 87
    display = fit_font(draw, max(copy['lines'], key=len), disp_path, display_size, 690, index=index)
    for y, line in zip((143, 244), copy['lines']):
        draw.text((48, y), line, font=display, fill=PAPER)
    draw.line((56, 362, 116, 362), fill=GOLD, width=4)
    draw.text((135, 349), copy['verbs'], font=small, fill='#c3ccc0')
    paste_filmstrip(image, draw, sources)
    draw.line((52, 402, 1388, 402), fill='#53605a')
    draw.text((54, 414), copy['footer'], font=small, fill=MUTED)
    draw.text((1388, 416), 'LEOGUOLABS', font=ImageFont.truetype(fonts['latin'], 16), fill=MUTED, anchor='ra')
    return image


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--latin-font', type=Path)
    parser.add_argument('--display-font', type=Path)
    parser.add_argument('--cjk-font', type=Path)
    parser.add_argument('--ja-font', type=Path)
    parser.add_argument('--hi-font', type=Path)
    parser.add_argument('--style', help='Regenerate one style preview without changing the covers.')
    parser.add_argument('--covers', nargs='*', choices=('en', 'zh', LANGUAGE, 'ja', 'hi'),
                        help='Regenerate only the selected README covers without touching previews.')
    args = parser.parse_args()
    fonts = {
        'latin': find_font(args.latin_font, [ROOT/'productions/ai-learning-midcentury/assets/fonts/Jost.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']),
        'display': find_font(args.display_font, ['/System/Library/Fonts/Supplemental/Georgia.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf']),
        'cjk': find_font(args.cjk_font, ['/System/Library/Fonts/Supplemental/Songti.ttc', '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc', 'C:/Windows/Fonts/msyh.ttc']),
        'ja': find_font(args.ja_font, ['/System/Library/Fonts/ヒラギノ明朝 ProN.ttc', '/System/Library/Fonts/Hiragino Sans GB.ttc', '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc'], required=False),
        'hi': find_font(args.hi_font, ['/System/Library/Fonts/Supplemental/ITFDevanagari.ttc', '/System/Library/Fonts/Kohinoor.ttc', '/usr/share/fonts/truetype/noto/NotoSerifDevanagari-Regular.ttf'], required=False),
    }
    catalog = json.loads((ROOT/'styles.json').read_text())['styles']
    records = {item['style']: item for item in json.loads((ART/'frames.json').read_text())['frames']}
    entries = [(ordinal, entry) for ordinal, entry in enumerate(catalog, 1)
               if entry['id'] in records and (not args.style or entry['id'] == args.style)]
    if args.style and not entries:
        raise ValueError(f'No retained film frame for style: {args.style}')
    if args.covers is not None:
        cover_langs = args.covers or ['en', 'zh', LANGUAGE, 'ja', 'hi']
        sources = []
        for _, entry in entries[:6]:
            with Image.open(ROOT / records[entry['id']]['image']) as decoded:
                source = decoded.convert('RGB')
            if source.size != (1440, 810):
                raise ValueError(f"Unexpected source frame dimensions: {entry['id']}")
            sources.append(source)
        for language in cover_langs:
            cover(sources, language, fonts).save(ART / f'cover-{language}.png', optimize=True)
        print(f"Updated covers: {', '.join(cover_langs)}.")
        return

    sources = []
    for ordinal, entry in entries:
        record = records[entry['id']]
        with Image.open(ROOT/record['image']) as decoded:
            source = decoded.convert('RGB')
        if source.size != (1440, 810):
            raise ValueError(f"Unexpected source frame dimensions: {entry['id']}")
        sources.append(source)
        (ART/'previews').mkdir(exist_ok=True)
        for language in ('en', 'zh'):
            preview(source, entry, ordinal, language, fonts).save(ART/f'previews/{entry["id"]}.{language}.jpg', quality=94, subsampling=0)
    if not args.style:
        # Keep the existing six-slot covers; additional styles join the atlas.
        for language in ('en', 'zh', LANGUAGE, 'ja', 'hi'):
            cover(sources[:6], language, fonts).save(ART/f'cover-{language}.png', optimize=True)
    print('Updated film-frame previews' + (' and covers.' if not args.style else '.'))


if __name__ == '__main__':
    main()
