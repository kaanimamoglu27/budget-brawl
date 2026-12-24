// Budget Wars: mağaza ekran görüntüleri için ham oyun çekimleri (Playwright).
// Kullanım: node tools/store_shots.js <çıktı klasörü>
// Oyun gerçek motoruyla, sahte saat (page.clock) ile hızlandırılarak oynatılır; oyuncu adı "Kaan".
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = process.argv[2] || 'out';
const LANGS = (process.env.LANGS || 'tr,en,ar,fr,de,es').split(',');
const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'index.html');

const ONLY_SCENES = (process.env.SCENES || '').split(',').filter(Boolean).map(Number);
const SCENES_ALL = [
  { id: 1, kind: 'auction', cat: 'burger', stopIdx: 4, seed: 11 },
  { id: 2, kind: 'end', cat: 'burger', seed: 23 },
  { id: 3, kind: 'arena' },
  { id: 4, kind: 'end', cat: 'basketball', seed: 7 },
  { id: 5, kind: 'auction', cat: 'w_tatil', stopIdx: 5, seed: 5 },
  { id: 6, kind: 'auction', cat: 'vs_titan', stopIdx: 2, seed: 3 },
  { id: 7, kind: 'menu' },
  { id: 8, kind: 'eval', js: "leave(); setNav && setNav('nPlay'); openPremium()" },
  { id: 9, kind: 'eval', js: "leave(); setNav && setNav('nPlay'); openStyle(); document.querySelectorAll('#ovBox *').forEach(e => { if (e.children.length === 0 && /Web s\\u00fcr\\u00fcm\\u00fcnde/.test(e.textContent)) e.style.display = 'none'; })" },
];
const SCENES = ONLY_SCENES.length ? SCENES_ALL.filter(s => ONLY_SCENES.includes(s.id)) : SCENES_ALL;

async function shoot(lang) {
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ channel: 'chrome' }); }
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
    locale: lang,
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('[pageerror]', lang, e.message));
  await page.clock.install({ time: new Date('2026-12-20T12:00:00Z') });
  await page.addInitScript(({ lang }) => {
    // tekrarlanabilir rastgelelik
    let s = 20261220; window.__seed = v => { s = v >>> 0; };
    Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const set = (k, v) => localStorage.setItem(k, v);
    set('bbLang', lang); set('bbLangSet', '1'); set('bbConsent', JSON.stringify({ ads: true, an: true }));
    set('bbATT', '1'); set('bbIntro', '1'); set('bbIntro2', '1'); set('bbName', 'Kaan'); set('bbPlat', JSON.stringify('ios'));
    set('bbMute', '1'); set('bbAv', JSON.stringify({ s: 1, c: 3, e: 2, m: 1, h: 1, a: 0 }));
    set('bbStat', JSON.stringify({ g: 34, w: 19, xp: 1320 }));
    window.__T = {};
  }, { lang });
  await page.goto(URL);
  await page.clock.runFor(6000);
  await page.waitForTimeout(800);
  const meta = { lang, scenes: {} };
  for (const sc of SCENES) {
    try {
      if (sc.kind === 'auction' || sc.kind === 'end') {
        await page.evaluate(({ sc }) => {
          window.__seed(sc.seed * 7919);
          try { document.querySelectorAll('#ov').forEach(o => o.classList.remove('on')); } catch (e) {}
          leave(); catSel = sc.cat; selBudget = 20; $('inName').value = 'Kaan';
          startSolo();
          S.players[1].name = 'kral_ege34';
          window.__done = false;
          const iv = setInterval(() => {
            if (!S) return;
            const t = now();
            if (S.phase === 'rps' && S.rps[0] == null) act(S, 0, { k: 'rps', c: Math.floor(Math.random() * 3) }, t);
            if (S.phase === 'auction') {
              if (sc.stopIdx != null && S.idx === sc.stopIdx) {
                clearInterval(iv); clearInterval(loopId); loopId = 0;
                act(S, 1, { k: 'bid', amt: 1 }, t); S.dl = t + 7000; S.tot = 8000;
                render(); window.__done = true; return;
              }
              const p = S.players[0];
              if (S.bid.by !== 0 && Math.random() < 0.12) { const amt = S.bid.amt + 1; if (amt <= p.left && amt <= 7) act(S, 0, { k: 'bid', amt }, t); }
            }
            if (S.phase === 'end' && sc.stopIdx == null) { clearInterval(iv); clearInterval(loopId); loopId = 0; render(); window.__done = true; }
          }, 50);
        }, { sc });
        for (let i = 0; i < 80; i++) { await page.clock.runFor(1500); const st = await page.evaluate(() => ({ d: window.__done, ph: S && S.phase, idx: S && S.idx })); if (i % 10 === 0) console.log('  ..', lang, sc.id, i, JSON.stringify(st)); if (st.d) break; }
        await page.clock.runFor(sc.kind === 'end' ? 4000 : 600);
      } else if (sc.kind === 'arena') {
        await page.evaluate(() => { leave(); show('s-arena'); setNav && setNav('nArena'); AR.tab = 'vote'; renderArena(); });
        await page.clock.runFor(1500);
      } else if (sc.kind === 'eval') {
        await page.evaluate(js => { try { (0, eval)(js); } catch (e) { console.log('evalerr', e.message); } }, sc.js);
        await page.clock.runFor(1500);
      } else if (sc.kind === 'menu') {
        await page.evaluate(() => { leave(); setNav && setNav('nPlay'); });
        await page.clock.runFor(1500);
      }
      await page.waitForTimeout(1200);
      const f = path.join(OUT, lang, sc.id + '.png');
      fs.mkdirSync(path.dirname(f), { recursive: true });
      await page.screenshot({ path: f });
      meta.scenes[sc.id] = await page.evaluate(() => ({ screen: document.body.dataset.s, phase: S && S.phase, idx: S && S.idx }));
      console.log('ok', lang, sc.id, JSON.stringify(meta.scenes[sc.id]));
    } catch (e) { console.log('FAIL', lang, sc.id, e.message); }
  }
  meta.games = await page.evaluate(() => (typeof PLAYC !== 'undefined' ? PLAYC.length : null));
  meta.tree = await page.evaluate(() => TREE.map(g => ({ id: g.id, n: g.n, games: g.games.length, soon: (g.soon || []).length })));
  fs.writeFileSync(path.join(OUT, lang, 'meta.json'), JSON.stringify(meta, null, 1));
  await browser.close();
}

(async () => { for (const l of LANGS) { const t0 = Date.now(); await Promise.race([shoot(l), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + l)), 240000))]).catch(e => console.log('LANGFAIL', e.message)); console.log('lang', l, (Date.now() - t0) / 1000, 's'); } process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
