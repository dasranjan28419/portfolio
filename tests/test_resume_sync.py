import io
import sys
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from sync_resume import parse_docx, render_resume, sync, START, END


def docx(paragraphs, styles=''):
    buffer = io.BytesIO()
    ns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
    with ZipFile(buffer, 'w') as z:
        z.writestr('word/document.xml', f'<w:document xmlns:w="{ns}"><w:body>{paragraphs}</w:body></w:document>')
        z.writestr('word/styles.xml', f'<w:styles xmlns:w="{ns}">{styles}</w:styles>')
    return buffer.getvalue()


def p(text, props=''):
    return f'<w:p><w:pPr>{props}</w:pPr><w:r><w:t>{text}</w:t></w:r></w:p>'


def heading(text, level):
    return p(text, f'<w:pStyle w:val="Heading{level}"/>')


def bullet(text, depth=0):
    return p(text, f'<w:numPr><w:ilvl w:val="{depth}"/><w:numId w:val="1"/></w:numPr>')


class ResumeSyncTests(unittest.TestCase):
    def test_heading_hierarchy_and_nested_lists(self):
        data = parse_docx(docx(heading('Awards', 1)+heading('Fellowships', 2)+bullet('Award')+bullet('Details', 1)+heading('Honors', 3)+bullet('Honor')), {})
        html = render_resume(data)
        self.assertIn('<h3 class="resume-subheading">Fellowships</h3>', html)
        self.assertIn('<h4 class="resume-subheading">Honors</h4>', html)
        self.assertIn('<li>Award<ul', html)
        self.assertNotIn('<li>Fellowships', html)

    def test_numbered_publication_with_heading_style_remains_a_bullet(self):
        props = '<w:pStyle w:val="Heading5"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="15"/></w:numPr>'
        source = heading('Publications', 1)+heading('Under review', 2)+bullet('First paper')+p('Second paper', props)+bullet('Third paper')
        data = parse_docx(docx(source), {})
        blocks = data['sections'][0]['blocks']
        self.assertEqual([b['type'] for b in blocks], ['heading', 'bullet', 'bullet', 'bullet'])
        html = render_resume(data)
        self.assertEqual(html.count('<ul'), 1)
        self.assertIn('<li>Second paper</li>', html)

    def test_inherited_style_and_explicit_outline(self):
        styles = '<w:style w:styleId="Custom"><w:basedOn w:val="Heading1"/></w:style>'
        data = parse_docx(docx(p('Experience', '<w:pStyle w:val="Custom"/>')+p('Company', '<w:outlineLvl w:val="1"/>')+bullet('Work'), styles), {})
        self.assertEqual(data['sections'][0]['title'], 'Experience')
        self.assertEqual(data['sections'][0]['blocks'][0]['level'], 3)

    def test_legacy_labels_and_literal_bullets(self):
        config = {'legacy_section_titles': {'AWARDS': 'Awards'}, 'legacy_subheadings': ['Fellowships'], 'required_sections': ['Awards']}
        data = parse_docx(docx(p('AWARDS')+p('Fellowships')+p('● Fellowship detail')), config)
        self.assertEqual([b['type'] for b in data['sections'][0]['blocks']], ['heading', 'bullet'])
        self.assertEqual(data['sections'][0]['blocks'][1]['text'], 'Fellowship detail')

    def test_escapes_document_markup(self):
        html = render_resume(parse_docx(docx(heading('Experience', 1)+bullet('&lt;script&gt; &amp; text')), {}))
        self.assertIn('&lt;script&gt; &amp; text', html)
        self.assertNotIn('<script>', html)

    def test_changed_document_updates_and_identical_document_is_noop(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root/'resume').mkdir(); (root/'assets').mkdir()
            target = root/'resume/index.html'
            target.write_text('header'+START+'old'+END+'footer')
            initial = docx(heading('Experience', 1)+bullet('Original'))
            edited = docx(heading('Experience', 1)+bullet('Edited'))
            self.assertEqual(len(sync(initial, root, {})), 2)
            before = target.stat().st_mtime_ns
            self.assertEqual(sync(initial, root, {}), [])
            self.assertEqual(target.stat().st_mtime_ns, before)
            self.assertEqual(len(sync(edited, root, {})), 2)
            self.assertIn('Edited', target.read_text())
            self.assertTrue(target.read_text().endswith('footer'))

    def test_invalid_export_and_missing_sections_leave_site_unchanged(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root/'resume').mkdir(); (root/'assets').mkdir()
            target = root/'resume/index.html'
            target.write_text(START+'existing'+END)
            for data in [b'<html>Login required</html>', docx(p('No heading')), docx(heading('Experience', 1)+bullet('Work'))]:
                with self.assertRaises(Exception):
                    sync(data, root, {'required_sections': ['Awards']})
                self.assertEqual(target.read_text(), START+'existing'+END)
                self.assertFalse((root/'assets/resume.json').exists())


if __name__ == '__main__':
    unittest.main()
