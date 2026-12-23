import sys, os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from captions import C, BG
RAW, OUT = sys.argv[1], sys.argv[2]
LANGS = sys.argv[3].split(',') if len(sys.argv) > 3 else list(C)
GAMES = int(os.environ.get('GAMES', '28'))
W, H = 1320, 2868
REPO = '/home/claude/budget-brawl'
LAT8, LAT7 = '/home/claude/bwwork/Bricolage-800.ttf', '/home/claude/bwwork/Bricolage-700.ttf'
AR9 = '/home/claude/bwwork/Cairo-900.ttf'
AR7 = '/home/claude/bwwork/Cairo-700.ttf'
EMO = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
CREAM, DARK = (255, 246, 232), (38, 22, 14)
ICON = Image.open(REPO + '/app/store/icon-1024.png').convert('RGBA')
LOCMAP = {'tr': 'tr', 'en': 'en', 'fr': 'fr', 'de': 'de', 'es': 'es', 'ar': 'ar'}

def font(lang, bold, size):
    if lang == 'ar': return ImageFont.truetype(AR9 if bold else AR7, size)
    return ImageFont.truetype(LAT8 if bold else LAT7, size)

def tw(d, s, f, lang):
    kw = {'direction': 'rtl', 'language': 'ar'} if lang == 'ar' else {}
    b = d.textbbox((0, 0), s, font=f, **kw); return b[2] - b[0], b

def emoji(ch, size):
    f = ImageFont.truetype(EMO, 109)
    im = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); ImageDraw.Draw(im).text((10, 10), ch, font=f, embedded_color=True)
    im = im.crop(im.getbbox()); return im.resize((size, int(size * im.height / im.width)), Image.LANCZOS)

def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    im = im.convert('RGBA'); im.putalpha(m); return im

def make(lang, i, raw):
    badge, title, emo, sub = C[lang][i]
    title = [t.replace('{n}', str(GAMES)) for t in title]
    top, bot = BG[i]
    img = Image.new('RGB', (W, H), top)
    g = Image.linear_gradient('L').resize((W, H))
    img = Image.composite(Image.new('RGB', (W, H), bot), img, g).convert('RGBA')
    d = ImageDraw.Draw(img)
    rtl = lang == 'ar'
    M = 90
    rnd = random.Random(i * 31 + 7)
    # konfeti (yazısız sağ/sol bölge)
    cols = [(255, 214, 74), (255, 255, 255), (60, 30, 20), (255, 140, 90), (255, 190, 200)]
    for _ in range(14):
        x = rnd.randint(W - 380, W - 60) if not rtl else rnd.randint(60, 380); y = rnd.randint(420, 760)
        c = Image.new('RGBA', (26, 12), cols[rnd.randrange(len(cols))] + (220,)).rotate(rnd.randint(0, 180), expand=True)
        img.alpha_composite(c, (x, y))
    # ikon
    ic = rounded(ICON.resize((250, 250), Image.LANCZOS), 56)
    sh = Image.new('RGBA', (290, 290), (0, 0, 0, 0)); sh.paste((0, 0, 0, 90), (20, 26, 270, 276), rounded(Image.new('RGB', (250, 250)), 56).split()[3])
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    ang = -7 if not rtl else 7
    ix = W - M - 270 if not rtl else M - 20
    img.alpha_composite(sh.rotate(ang, expand=True, resample=Image.BICUBIC), (ix - 10, 110))
    img.alpha_composite(ic.rotate(ang, expand=True, resample=Image.BICUBIC), (ix, 110))
    # rozet
    bf = font(lang, True, 40)
    bw, bb = tw(d, badge, bf, lang)
    bx = M if not rtl else W - M - bw - 56
    pill = Image.new('RGBA', (bw + 56, 74), (0, 0, 0, 0)); ImageDraw.Draw(pill).rounded_rectangle((0, 0, bw + 55, 73), 20, fill=DARK + (255,))
    pd = ImageDraw.Draw(pill); kw = {'direction': 'rtl', 'language': 'ar'} if rtl else {}
    pd.text((28 - bb[0], 37 - (bb[1] + bb[3]) / 2), badge, font=bf, fill=CREAM, **kw)
    img.alpha_composite(pill.rotate(2 if not rtl else -2, expand=True, resample=Image.BICUBIC), (bx, 92))
    # başlık: satır 1 ikonun yanında (dar), satır 2 + emoji geniş
    size = 132
    while True:
        tf = font(lang, True, size)
        es = int(size * 0.92) if emo else 0
        w1 = tw(d, title[0], tf, lang)[0]; w2 = tw(d, title[1], tf, lang)[0] + (es + 24 if emo else 0)
        if (w1 <= W - 2 * M - 350 and w2 <= W - 2 * M - 380) or size <= 70: break
        size -= 4
    lh = int(size * (1.12 if rtl else 1.0)); y = 205
    for k, line in enumerate(title):
        lw, b = tw(d, line, tf, lang)
        x = M if not rtl else W - M - lw
        if rtl and k == 1 and emo: x = W - M - lw
        d.text((x - b[0], y - b[1] + (8 if rtl else 0)), line, font=tf, fill=CREAM, **({'direction': 'rtl', 'language': 'ar'} if rtl else {}))
        if k == 1 and emo:
            e = emoji(emo, es)
            ex = x + lw + 24 if not rtl else x - 40 - es
            img.alpha_composite(e, (int(ex), int(y + (size - e.height) / 2 + 4)))
        y += lh
    # alt yazı
    ss = 46
    while True:
        sf = font(lang, False, ss)
        if max(tw(d, s, sf, lang)[0] for s in sub) <= W - 2 * M - (0 if True else 0) or ss <= 30: break
        ss -= 2
    y += 40
    for s in sub:
        sw, b = tw(d, s, sf, lang)
        x = M if not rtl else W - M - sw
        d.text((x - b[0], y - b[1]), s, font=sf, fill=(255, 255, 255), **({'direction': 'rtl', 'language': 'ar'} if rtl else {}))
        y += int(ss * (1.35 if rtl else 1.25))
    # telefon
    sc = Image.open(raw).convert('RGB')
    pw = 1040; ph = int(sc.height * pw / sc.width)
    sc = rounded(sc.resize((pw, ph), Image.LANCZOS), 70)
    bz = 26
    phone = Image.new('RGBA', (pw + 2 * bz, ph + 2 * bz), (0, 0, 0, 0))
    ImageDraw.Draw(phone).rounded_rectangle((0, 0, phone.width - 1, phone.height - 1), 96, fill=(30, 16, 10, 255))
    phone.alpha_composite(sc, (bz, bz))
    shadow = Image.new('RGBA', (phone.width + 120, phone.height + 120), (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 110), (60, 75, 60 + phone.width, 75 + phone.height), phone.split()[3])
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    rot = -2.0 if not rtl else 2.0
    py = max(y + 70, 860)
    shadow = shadow.rotate(rot, expand=True, resample=Image.BICUBIC); phone = phone.rotate(rot, expand=True, resample=Image.BICUBIC)
    px = (W - phone.width) // 2
    img.alpha_composite(shadow, (px - 60, py - 60)); img.alpha_composite(phone, (px, py))
    return img.convert('RGB')

os.makedirs(OUT + '/69', exist_ok=True); os.makedirs(OUT + '/65', exist_ok=True)
for lang in LANGS:
    for i in range(7):
        raw = os.path.join(RAW, lang, '%d.png' % (i + 1))
        if not os.path.exists(raw): print('missing', raw); continue
        im = make(lang, i, raw)
        im.save('%s/69/%s_%d.png' % (OUT, lang, i + 1), optimize=True)
        im65 = im.resize((1284, int(H * 1284 / W)), Image.LANCZOS).crop((0, 0, 1284, 2778))
        im65.save('%s/65/%s_%d.png' % (OUT, lang, i + 1), optimize=True)
    print('done', lang)
