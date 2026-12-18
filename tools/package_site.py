"""Package public runtime files only, leaving review documents private to the checkout."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
with ZipFile('/tmp/portfolio-v2-site.zip','w',ZIP_DEFLATED) as z:
    for file in sorted(root.rglob('*')):
        relative=file.relative_to(root)
        if not file.is_file() or any(p.startswith('.') for p in relative.parts): continue
        if relative.parts[0] in ['_archive','tools','review','templates']: continue
        if file.suffix in ['.md','.txt','.py','.cjs']: continue
        z.write(file,str(relative))
    z.writestr('.nojekyll','')
print('/tmp/portfolio-v2-site.zip')
