"""Copy runtime files only into a fresh GitHub Pages artifact directory."""
import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIRECTORIES = ('assets', 'images', 'about', 'beyond', 'contact', 'projects', 'resume', 'thoughts')
FILES = ('index.html', 'favicon.svg', '.nojekyll')
RUNTIME_SUFFIXES = {'.html', '.css', '.js', '.json', '.svg', '.webp', '.png', '.jpg', '.jpeg', '.gif', '.pdf', '.woff', '.woff2', '.ico'}


def build(output):
    output = output.resolve()
    if output == ROOT or ROOT in output.parents:
        raise ValueError('Build outside the source checkout.')
    output.mkdir(parents=True, exist_ok=False)
    for name in FILES:
        shutil.copy2(ROOT/name, output/name)
    for directory in DIRECTORIES:
        for source in sorted((ROOT/directory).rglob('*')):
            relative = source.relative_to(ROOT)
            if source.is_file() and not source.is_symlink() and not any(p.startswith('.') for p in relative.parts) and source.suffix.lower() in RUNTIME_SUFFIXES:
                target = output/relative
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, target)
    print(f'Static site built at {output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    build(parser.parse_args().output)
