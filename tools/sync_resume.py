"""Sync DOCX semantic headings/lists to static resume HTML; standard library only."""
import argparse
import io
import json
import os
import re
import sys
from html import escape
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
W = '{' + NS['w'] + '}'
START, END = '<!-- resume:start -->', '<!-- resume:end -->'


def val(element, path):
    found = element.find(path, NS) if element is not None else None
    return found.get(W + 'val') if found is not None else None


def parse_docx(content, config):
    with ZipFile(io.BytesIO(content)) as doc:
        body = ET.fromstring(doc.read('word/document.xml')).find('w:body', NS)
        styles = {}
        if 'word/styles.xml' in doc.namelist():
            styles = {s.get(W+'styleId'): s for s in ET.fromstring(doc.read('word/styles.xml')).findall('w:style', NS)}
        # Honor outline levels, Heading N styles, and inherited paragraph styles.
        def style_level(style_id, seen=None):
            seen = set() if seen is None else seen
            if not style_id or style_id in seen:
                return None
            seen.add(style_id)
            style = styles.get(style_id)
            outline = val(style, 'w:pPr/w:outlineLvl')
            if outline is not None:
                return int(outline)+1 if int(outline)<9 else None
            name = val(style, 'w:name') or style_id
            match = re.fullmatch(r'heading\s*(\d+)', name, re.I)
            return int(match[1]) if match else style_level(val(style, 'w:basedOn'), seen)

        sections, current = [], None
        for p in body.findall('.//w:p', NS):
            # Exclude document header/footer, deleted revisions and textboxes.
            text = ' '.join(''.join(x.text or '' for x in p.findall('.//w:t', NS)).split())
            if not text:
                continue
            outline = val(p, 'w:pPr/w:outlineLvl')
            level = (int(outline)+1 if int(outline)<9 else None) if outline is not None else style_level(val(p, 'w:pPr/w:pStyle'))
            legacy_title = config.get('legacy_section_titles', {}).get(text)
            if level is None and legacy_title:
                level = 1
            num = p.find('w:pPr/w:numPr', NS)
            literal_bullet = re.match(r'^[●•*]\s+', text)
            # List membership wins over incidental heading formatting on an item.
            if num is not None or literal_bullet:
                level = None
            # Compatibility for the current visually formatted (Normal-style) CV.
            if level is None and num is None and not literal_bullet:
                if text in config.get('legacy_subheadings', []) or any(text.startswith(prefix) for prefix in config.get('legacy_subheading_prefixes', [])):
                    level = 2
            if current is None and level == 2 and text.startswith(('Ph.D.', 'M.Tech,', 'B.Tech,', 'Data Scientist Certification,')):
                current = {'title': 'Education', 'blocks': []}
                sections.append(current)
            if level == 1:
                current = {'title': legacy_title or text, 'blocks': []}
                sections.append(current)
            elif current is not None:
                if level is not None:
                    current['blocks'].append({'type': 'heading', 'level': min(level+1, 6), 'text': text})
                elif num is not None or literal_bullet:
                    current['blocks'].append({'type': 'bullet', 'depth': int(val(num, 'w:ilvl') or 0), 'text': text[literal_bullet.end():] if literal_bullet else text})
                else:
                    current['blocks'].append({'type': 'paragraph', 'text': text})
        if not sections or not any(s['blocks'] for s in sections):
            raise ValueError('No resume sections found; use Heading 1 / Heading 2 in the source document.')
        titles = {s['title'].casefold() for s in sections}
        if any(t.casefold() not in titles for t in config.get('required_sections', [])):
            raise ValueError('Required resume sections are missing; refusing to replace the current resume.')
        if any(not s['blocks'] for s in sections):
            raise ValueError('An empty section was found; check document heading levels before syncing.')
        return {'sections': sections}


def render_bullets(blocks):
    # Build a tree so nested lists remain inside their parent <li>.
    roots, stack = [], []
    for block in blocks:
        depth = block['depth']
        while stack and stack[-1][0] >= depth:
            stack.pop()
        node = {'text': block['text'], 'children': []}
        (stack[-1][1]['children'] if stack else roots).append(node)
        stack.append((depth, node))
    def render(nodes):
        return '<ul class="resume-list">\n' + '\n'.join('<li>'+escape(n['text'])+(render(n['children']) if n['children'] else '')+'</li>' for n in nodes) + '\n</ul>'
    return render(roots)


def render_resume(data):
    lines = []
    for section in data['sections']:
        lines.append('<section class="resume-section">\n<h2>'+escape(section['title'])+'</h2>\n<div class="resume-content">')
        bullets = []
        for block in section['blocks']:
            if block['type'] == 'bullet':
                bullets.append(block)
                continue
            if bullets:
                lines.append(render_bullets(bullets)); bullets = []
            if block['type'] == 'heading':
                level = block['level']
                lines.append(f'<h{level} class="resume-subheading">{escape(block["text"])}</h{level}>')
            else:
                lines.append('<p>'+escape(block['text'])+'</p>')
        if bullets:
            lines.append(render_bullets(bullets))
        lines.append('</div>\n</section>')
    return '\n'.join(lines)


def sync(content, root, config):
    data = parse_docx(content, config)
    target = root / 'resume/index.html'
    html = target.read_text()
    if html.count(START) != 1 or html.count(END) != 1:
        raise ValueError('Expected exactly one resume marker pair.')
    before, rest = html.split(START)
    _, after = rest.split(END)
    outputs = {target: before+START+'\n'+render_resume(data)+'\n'+END+after,
               root / 'assets/resume.json': json.dumps(data, ensure_ascii=False, indent=2)+'\n'}
    changed = []
    for path, value in outputs.items():
        if not path.exists() or path.read_text() != value:
            path.write_text(value)
            changed.append(str(path.relative_to(root)))
    return changed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', help='Local DOCX or HTTPS Google Docs link/export URL')
    parser.add_argument('--root', type=Path, default=ROOT)
    args = parser.parse_args()
    config = json.loads((args.root/'tools/resume-source.json').read_text())
    source = args.source or os.environ.get('RESUME_SOURCE_URL') or f'https://docs.google.com/document/d/{config["document_id"]}/export?format=docx'
    if source.startswith('https://'):
        match = re.fullmatch(r'https://docs\.google\.com/document/d/([A-Za-z0-9_-]+)(?:/.*)?', source)
        if match:
            source = f'https://docs.google.com/document/d/{match[1]}/export?format=docx'
        with urlopen(source, timeout=60) as response:
            content = response.read(10_000_001)
        if len(content) > 10_000_000:
            raise ValueError('Resume export exceeds 10 MB.')
    else:
        content = Path(source).read_bytes()
    changed = sync(content, args.root, config)
    print('Updated: '+', '.join(changed) if changed else 'Resume unchanged; no commit needed.')


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        # Do not echo URLs, response bodies, or possible source credentials.
        print(f'Resume sync failed ({type(error).__name__}). Check source access and document structure; no commit was made.', file=sys.stderr)
        sys.exit(1)
