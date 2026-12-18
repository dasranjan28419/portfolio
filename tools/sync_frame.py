"""Sync the shared header/footer templates into static pages. No build is needed to serve them."""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
templates = root / 'templates'
for file in [root/'index.html', *[f for d in ['about','resume','contact','beyond','projects'] for f in (root/d).rglob('index.html')]]:
    relative = file.relative_to(root)
    depth = len(relative.parts)-1
    base = '../'*depth or './'
    active = 'home' if depth == 0 else relative.parts[0]
    header = (templates/'header.html').read_text().replace('{base}',base)
    pattern = rf'(<a href="{re.escape(base)}{("" if active=="home" else active+"/")}")'
    header = re.sub(pattern,r'\1 aria-current="page"',header)
    footer = (templates/'footer.html').read_text().replace('{base}',base)
    text = file.read_text()
    text = re.sub(r'<header class="site-header">.*?</header>',lambda _:header,text,flags=re.S)
    text = re.sub(r'<footer class="site-footer">.*?</footer>',lambda _:footer,text,flags=re.S)
    file.write_text(text)
print('Updated shared frame in all 18 pages')
