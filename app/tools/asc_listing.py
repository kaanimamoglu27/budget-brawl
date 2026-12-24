#!/usr/bin/env python3
"""Budget Wars: the store listing and the two in-app purchase drafts in App Store Connect (no declarations, no app price, no release settings).
  python3 app/tools/asc_listing.py dump   -> prints what App Store Connect holds now (changes nothing)
  python3 app/tools/asc_listing.py write  -> name/subtitle, version texts, 6.9" screenshots, review notes for every locale
Uses the same ASC_* environment variables as asc_setup.py. Never submits for review."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
sys.argv = sys.argv[:2]
import asc_setup as A

MODE = sys.argv[1] if len(sys.argv) > 1 else 'dump'
M = A.M


def dump(app):
    A.note('Uygulama', '%s (%s) ana dil %s' % (app['attributes']['name'], app['id'], app['attributes'].get('primaryLocale')))
    info = A.editable_app_info(app)
    for l in A.get('/v1/appInfos/%s/appInfoLocalizations' % info['id'])['data']:
        a = l['attributes']; A.note('Ad/alt başlık %s' % a['locale'], '%s / %s / gizlilik %s' % (a.get('name'), a.get('subtitle'), a.get('privacyPolicyUrl')))
    vs = A.get('/v1/apps/%s/appStoreVersions?filter[platform]=IOS&limit=20' % app['id'])['data']
    for v in vs: A.note('Sürüm', '%s %s (oluşturma %s)' % (v['attributes']['versionString'], v['attributes']['appStoreState'], v['attributes'].get('createdDate')))
    v = A.editable_version(app)
    if not v: A.warn('Sürüm', 'düzenlenebilir sürüm yok'); return
    for l in A.get('/v1/appStoreVersions/%s/appStoreVersionLocalizations' % v['id'])['data']:
        a = l['attributes']
        A.note('Sürüm metni %s' % a['locale'], 'açıklama: %s | anahtar: %s | tanıtım: %s | destek: %s' % ((a.get('description') or '')[:160], a.get('keywords'), a.get('promotionalText'), a.get('supportUrl')))
        for s in A.get('/v1/appStoreVersionLocalizations/%s/appScreenshotSets' % l['id'])['data']:
            shots = A.get('/v1/appScreenshotSets/%s/appScreenshots?limit=20' % s['id'])['data']
            A.note('Ekran görüntüsü %s' % a['locale'], '%s: %d dosya: %s' % (s['attributes']['screenshotDisplayType'], len(shots), ', '.join(x['attributes'].get('fileName') or '?' for x in shots)))
    try:
        r = A.get('/v1/appStoreVersions/%s/appStoreReviewDetail' % v['id'])['data']
        if r: A.note('İnceleme notu', (r['attributes'].get('notes') or '')[:300])
    except A.ApiError as e: A.note('İnceleme notu', 'yok (%s)' % str(e)[:80])
    ip = A.get('/v1/apps/%s/inAppPurchasesV2?limit=50' % app['id'])['data']
    A.note('Satın almalar', ' ; '.join('%s=%s' % (x['attributes']['productId'], x['attributes']['state']) for x in ip) or 'yok')
    for x in ip:
        try:
            locs = A.get('/v2/inAppPurchases/%s/inAppPurchaseLocalizations' % x['id'])['data']
            rs = A.get('/v2/inAppPurchases/%s/appStoreReviewScreenshot' % x['id']).get('data')
            A.note('Satın alma %s' % x['attributes']['productId'], 'diller: %s | inceleme görseli: %s' % (', '.join(l['attributes']['locale'] for l in locs), (rs or {}).get('attributes', {}).get('fileName')))
        except A.ApiError as e: A.note('Satın alma %s' % x['attributes']['productId'], str(e)[:120])


def write(app):
    info = A.editable_app_info(app)
    have = {l['attributes']['locale']: l for l in A.get('/v1/appInfos/%s/appInfoLocalizations' % info['id'])['data']}
    for loc, d in M['localizations'].items():
        attrs = {'name': d['name'], 'subtitle': d['subtitle'], 'privacyPolicyUrl': M['urls']['privacy']}
        if loc in have and have[loc]['attributes'].get('name'):
            attrs['name'] = have[loc]['attributes']['name']   # App Store Connect'te zaten olan adı koru
        try:
            if loc in have: A.patch('/v1/appInfoLocalizations/%s' % have[loc]['id'], {'data': {'type': 'appInfoLocalizations', 'id': have[loc]['id'], 'attributes': attrs}})
            else: A.post('/v1/appInfoLocalizations', {'data': {'type': 'appInfoLocalizations', 'attributes': dict(attrs, locale=loc), 'relationships': {'appInfo': {'data': {'type': 'appInfos', 'id': info['id']}}}}})
            A.note('Ad ve alt başlık', '%s: %s / %s' % (loc, d['name'], d['subtitle']))
        except A.ApiError as e: A.warn('Ad ve alt başlık %s' % loc, e)
    v = A.editable_version(app)
    if not v: A.warn('Sürüm', 'düzenlenebilir sürüm yok'); return
    have = {l['attributes']['locale']: l for l in A.get('/v1/appStoreVersions/%s/appStoreVersionLocalizations' % v['id'])['data']}
    for loc, d in M['localizations'].items():
        attrs = {'description': d['description'], 'keywords': d['keywords'], 'promotionalText': d['promotionalText'], 'supportUrl': M['urls']['support'], 'marketingUrl': M['urls']['marketing']}
        try:
            if loc in have: A.patch('/v1/appStoreVersionLocalizations/%s' % have[loc]['id'], {'data': {'type': 'appStoreVersionLocalizations', 'id': have[loc]['id'], 'attributes': attrs}})
            else: A.post('/v1/appStoreVersionLocalizations', {'data': {'type': 'appStoreVersionLocalizations', 'attributes': dict(attrs, locale=loc), 'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': v['id']}}}}})
            A.note('Sürüm metinleri', loc)
        except A.ApiError as e: A.warn('Sürüm metinleri %s' % loc, e)
    A.screenshots(app)
    try:
        r = A.get('/v1/appStoreVersions/%s/appStoreReviewDetail' % v['id'])['data']
        notes = M['localizations']['tr']['reviewNotes']
        if r: A.patch('/v1/appStoreReviewDetails/%s' % r['id'], {'data': {'type': 'appStoreReviewDetails', 'id': r['id'], 'attributes': {'notes': notes}}})
        else: A.post('/v1/appStoreReviewDetails', {'data': {'type': 'appStoreReviewDetails', 'attributes': {'notes': notes, 'demoAccountRequired': False}, 'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': v['id']}}}}})
        A.note('İnceleme notu', 'güncellendi')
    except A.ApiError as e: A.warn('İnceleme notu', e)
    A.iaps(app)   # satın alma ürünleri: taslak, yerelleştirme, fiyat, ülke, inceleme görseli (incelemeye göndermez)


app = A.find_app()
if not app: A.warn('Uygulama', 'kayıt bulunamadı'); sys.exit(1)
(write if MODE == 'write' else dump)(app)
if MODE == 'write': dump(app)
