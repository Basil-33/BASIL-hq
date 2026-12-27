"""Inline everything into one file that opens in any browser: python3 build.py out.html [seed.json]"""
import sys,pathlib
d=pathlib.Path(__file__).parent;h=(d/'index.html').read_text()
seed=pathlib.Path(sys.argv[2]).read_text().replace('<','\\u003c') if len(sys.argv)>2 else ''
for n in ('scene.js','app.js'):
    s=(d/n).read_text();assert '</script' not in s
    h=h.replace(f'<script src="{n}"></script>',(f'<script>window.ZANBIL_SEED={seed}</script>\n' if seed and n=='scene.js' else '')+f'<script>\n{s}</script>')
pathlib.Path(sys.argv[1]).write_text(h)
