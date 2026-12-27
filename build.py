"""Rebuild index.html from the files in source/. Run from this folder: python build.py"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'source'
ORDER = ['plan', 'kit', 'house', 'furniture', 'floors', 'upper', 'app']  # load order matters

page = (SRC / 'index.html').read_text(encoding='utf-8')
for name in ORDER:
    js = (SRC / f'{name}.js').read_text(encoding='utf-8')
    tag = f'<script src="{name}.js"></script>'
    assert page.count(tag) == 1 and '</script' not in js, name
    page = page.replace(tag, '<script>\n' + js + '\n</script>')
(ROOT / 'index.html').write_bytes(page.encode('utf-8'))
print('index.html built')
