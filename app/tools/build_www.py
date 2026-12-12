#!/usr/bin/env python3
"""Builds app/www from the single-file game (../index.html) plus ../img and ../fonts, and loads ads-config.js, ads.js,
native-bridge.js and flix-privacy.js before the game. Fails if anything external is referenced (the app must work offline)."""
import re, sys, shutil, pathlib
app = pathlib.Path(__file__).resolve().parent.parent
root = app.parent
s = (root / 'index.html').read_text(encoding='utf-8')
tags = '<script src="flix-net.js"></script>\n<script src="ads-config.js"></script>\n<script src="ads.js"></script>\n<script src="native-bridge.js"></script>\n<script src="flix-privacy.js"></script>\n'
if '</head>' not in s: sys.exit('no </head> in game file')
s = s.replace('</head>', tags + '</head>', 1)
left = re.findall(r'(?:src|href)="(https?://[^"]+)"', s) + re.findall(r'url\((https?://[^)]+)\)', s)
if left: sys.exit('external resources still referenced: %s' % left)
www = app / 'www'
(www / 'index.html').write_text(s, encoding='utf-8')
for d in ('img', 'fonts'):
    if (www / d).exists(): shutil.rmtree(www / d)
    shutil.copytree(root / d, www / d)
print('www/index.html written', len(s), 'bytes; img and fonts copied')
