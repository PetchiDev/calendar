import collections
import json
import re
import sys
import unicodedata

try:
    import pymupdf
except ImportError:
    import fitz as pymupdf

CSX = {
    '\xe0': 'ā', '\xe3': 'ī', '\xe5': 'ū', '\xef': 'ṅ', '\xa4': 'ñ', '\xf1': 'ṭ', '\xf3': 'ḍ', '\xf5': 'ṇ',
    '\xf7': 'ś', '\xf9': 'ṣ', '\xfc': 'ṃ', '\xfe': 'ḥ', '\xb9': 'ē', '\xba': 'ō', '\xd7': 'ḻ', '\x9f': 'ṟ',
}
ACCENTS = {'\xaf': '\u0304', '\xb4': '\u0301', '\u02d9': '\u0307', '\u02dc': '\u0303'}
SKIP_FONTS = ('CMR12', 'CMR10', 'CMR7', 'CMSL12', 'CMBXSL10', 'CMSY7')
TITLES_TA = [
    'பெரியாழ்வார் திருமொழித் தனியன்கள்', 'திருப்பல்லாண்டு', 'திருப்பள்ளியெழுச்சி', 'திருப்பாவை', 'வெண்ணெயளைந்த',
    'திருமஞ்சன காலத்தில் சேர்த்து அனுசந்திக்கும் பாசுரங்கள்', 'ஆநிரை', 'இந்திரனோடு', 'சென்னியோங்கு', 'அமலனாதிபிரான்',
    'கண்ணிநுண் சிறுத்தாம்பு', 'திருவாய்மொழித் தனியன்கள்', 'உயர்வற', 'வீடுமின்', 'கிளரொளி', 'ஒழிவில் காலம்', 'ஒன்றும் தேவும்',
    'ஆராவமுதே', 'உலகம் உண்ட', 'கங்குலும் பகலும்', 'நெடுமாற்கடிமை', 'மாலை நண்ணி', 'சூழ்விசும்பு', 'முனியே',
    'இராமானுச நூற்றந்தாதி', 'வாரணமாயிரம்', 'நாலாயிர திவ்யப் பிரபந்தத் தனியன்கள்', 'அடைக்கலப்பத்து', 'மும்மணிக்கோவை',
    'நவமணிமாலை', 'அதிகார சங்கிரகம்', 'பிரபந்த சாரம்', 'பிள்ளையந்தாதி', 'சாற்றுமுறை', 'ஸ்வாமி நிகமாந்த மஹாதேசிகன் திருநாள் பாட்டு',
    'ஸ்ரீ தேசிக மங்களம்',
]
FOLD = str.maketrans('āīūēōṅñṭḍṇśṣṃḥḷḻṟṛṝ', 'aiueonntdnssmhllrrr')
VERSE_END = re.compile(r'\s*(?:\(\s*(\d+)\s*\)|॥\s*(\d+)\s*॥)\s*$')
MID = 313
MERGES = []
NOTES = []
LEFT_OUT = collections.Counter()


def font_kind(font):
    if font.startswith('LMRoman'):
        return None
    if font.startswith('Type3'):
        return 'main'
    if font.startswith('CMBXTI'):
        return 'skt'
    if font.startswith('WiknerSanskrit'):
        return 'danda'
    if font.startswith('CMMI'):
        return 'star'
    if font.startswith('CMBSY'):
        return 'prime'
    if font.startswith('CMBX12'):
        return 'num'
    if font.startswith(SKIP_FONTS):
        return 'skip'
    if font.startswith('CMSY'):
        return 'mark'
    raise ValueError(f'unknown font {font}')


def spans_of(page, flags):
    for block in page.get_text('rawdict', flags=flags)['blocks']:
        for line in block.get('lines', []):
            yield from line['spans']


def read_chars(page):
    plain = pymupdf.TEXTFLAGS_RAWDICT & ~pymupdf.TEXT_PRESERVE_IMAGES
    out = []
    for span in page.get_texttrace():
        if font_kind(span['font']) == 'danda':
            out.extend({'ch': '\xc1', 'kind': 'danda', 'bold': False, 'x0': c[2][0], 'x1': c[2][0] + 0.5, 'y': c[2][1], 'marks': []} for c in span['chars'])
    for span in spans_of(page, (plain | pymupdf.TEXT_INHIBIT_SPACES) & ~pymupdf.TEXT_PRESERVE_LIGATURES):
        if True:
            if True:
                kind = font_kind(span['font'])
                if kind in (None, 'danda'):
                    continue
                bold = span['font'].startswith('Type3 (166')
                for c in span['chars']:
                    ch = c['c']
                    if kind == 'main':
                        if ch in CSX:
                            ch = CSX[ch]
                        elif ch.isspace() or ord(ch) < 32:
                            ch = 'c'
                        elif ord(ch) > 126:
                            raise ValueError(f'unmapped letter {ch!r} on page {page.number + 1}')
                    elif ch.isspace():
                        continue
                    out.append({'ch': ch, 'kind': kind, 'bold': bold, 'x0': c['bbox'][0], 'x1': c['bbox'][2], 'y': c['origin'][1], 'marks': []})
    return out


def group_lines(chars):
    lines = []
    for c in sorted(chars, key=lambda c: (c['y'], c['x0'])):
        if lines and abs(lines[-1]['y'] - c['y']) <= 2.5:
            lines[-1]['chars'].append(c)
        else:
            lines.append({'y': c['y'], 'chars': [c]})
    return lines


def base_under(chars, mark):
    centre = (mark['x0'] + mark['x1']) / 2
    bases = [c for c in chars if c['kind'] in ('skt', 'main') and c['ch'] not in ACCENTS and c is not mark]
    if not bases:
        return None
    inside = [b for b in bases if b['x0'] - 0.6 <= centre <= b['x1'] + 0.6]
    pool = inside or bases
    return min(pool, key=lambda b: abs((b['x0'] + b['x1']) / 2 - centre))


def attach_floaters(lines):
    kept = []
    for index, line in enumerate(lines):
        chars = line['chars']
        if all(c['ch'] == '.' and c['kind'] == 'skt' for c in chars) and kept and 2.5 < line['y'] - kept[-1]['y'] < 6.5:
            for dot in chars:
                base = base_under(kept[-1]['chars'], dot)
                if base is None:
                    raise ValueError('dot with no letter above it')
                base['marks'].append('\u0323')
            continue
        if all(c['kind'] == 'skt' and c['ch'] in ACCENTS for c in chars):
            if index + 1 < len(lines) and lines[index + 1]['y'] - line['y'] < 6:
                lines[index + 1]['chars'].extend({**c, 'y': lines[index + 1]['y']} for c in chars)
                continue
            if kept and 6 < line['y'] - kept[-1]['y'] < 13 and all(c['ch'] == '¯' for c in chars):
                for bar in chars:
                    base = base_under(kept[-1]['chars'], bar)
                    if base is None or base['ch'] != 'l':
                        raise ValueError('line below a letter that is not l')
                    base['marks'].append('\u0331')
                continue
        if all(c['kind'] == 'mark' for c in chars) and index + 1 < len(lines) and lines[index + 1]['y'] - line['y'] < 9:
            lines[index + 1]['chars'].extend({**c, 'y': lines[index + 1]['y']} for c in chars)
            continue
        if all(c['kind'] == 'prime' for c in chars) and index + 1 < len(lines) and 2.5 < lines[index + 1]['y'] - line['y'] < 9:
            for prime in chars:
                lines[index + 1]['chars'].append({**prime, 'ch': "'", 'kind': 'apos', 'y': lines[index + 1]['y']})
            continue
        kept.append(line)
    return kept


def line_text(chars):
    chars = sorted(chars, key=lambda c: c['x0'])
    for accent in [c for c in chars if c['kind'] == 'skt' and c['ch'] in ACCENTS]:
        base = base_under(chars, accent)
        if base is None:
            raise ValueError('accent with no letter')
        base['marks'].append(ACCENTS[accent['ch']])
    text = ''
    prev = None
    for c in chars:
        if c['kind'] == 'skt' and c['ch'] in ACCENTS:
            continue
        ch = c['ch']
        if c['kind'] == 'skt':
            ch = unicodedata.normalize('NFC', ('i' if ch == '\u0131' else ch) + ''.join(sorted(c['marks'], key=lambda m: m != '\u0323')))
        elif c['kind'] == 'danda':
            ch = '।'
        elif c['kind'] == 'star':
            ch = '⋆'
        if prev is not None:
            gap = c['x0'] - prev['x1']
            limit = 2.6 if 'skt' in (c['kind'], prev['kind']) else 1.2
            joined = 'apos' in (c['kind'], prev['kind']) or (c['kind'] == 'danda' and prev['kind'] == 'danda')
            if gap > limit and not joined:
                text += ' '
        text += ch
        prev = c
    text = text.replace('।।', '॥')
    text = re.sub(r'\s*([।॥])\s*', r' \1 ', text)
    return re.sub(r'\s+', ' ', text).strip()


def page_lines(page):
    out = []
    for line in attach_floaters(group_lines(read_chars(page))):
        chars = line['chars']
        if any(c['kind'] == 'skip' for c in chars) or line['y'] < 75 or line['y'] > 735:
            LEFT_OUT[''.join(c['ch'] for c in sorted(chars, key=lambda c: c['x0']) if c['kind'] != 'main' or c['ch'].isascii())[:34]] += 1
            continue
        try:
            text = line_text(chars)
        except ValueError as error:
            raise ValueError(f'{error}: page {page.number + 1}, y {line["y"]:.1f}, {"".join(c["ch"] for c in chars)!r}') from error
        if not text:
            continue
        letters = [c for c in chars if c['kind'] in ('main', 'skt')]
        out.append({
            'page': page.number + 1,
            'y': line['y'],
            'x0': min(c['x0'] for c in chars),
            'x1': max(c['x1'] for c in chars),
            'text': text,
            'bold': bool(letters) and sum(c['bold'] for c in letters) > len(letters) / 2,
            'skt': sum(c['kind'] == 'skt' for c in letters) > len(letters) / 2,
        })
    return out


def is_centred(line):
    if abs((line['x0'] + line['x1']) / 2 - MID) > 5:
        return False
    plain = not line['skt'] and not re.search(r'[⋆‡।]', line['text']) and not VERSE_END.search(line['text'])
    return line['x0'] > 108 or plain


def split_blocks(lines):
    blocks = []
    for line in lines:
        same = blocks and blocks[-1][-1]['page'] == line['page'] and line['y'] - blocks[-1][-1]['y'] <= 25.5
        title_open = same and blocks[-1][0]['text'].startswith('॥') and not any(l['text'].endswith('॥') for l in blocks[-1])
        title_done = same and blocks[-1][0]['text'].startswith('॥') and not title_open and blocks[-1][0]['bold']
        if same and not title_done and (title_open or is_centred(line) == is_centred(blocks[-1][-1])):
            blocks[-1].append(line)
        else:
            blocks.append([line])
    return blocks


def slug(title):
    return re.sub(r'[^a-z0-9]+', '-', title.translate(FOLD)).strip('-')


def build_section(index, lines):
    blocks = split_blocks(lines)
    section = {'id': '', 'title': '', 'titleTa': TITLES_TA[index], 'page': lines[0]['page'], 'invocation': [], 'blocks': []}
    pending = None
    title_lines = 0
    for block in blocks:
        texts = [l['text'] for l in block]
        joined = ' '.join(texts)
        centred = all(is_centred(l) for l in block)
        if not section['title']:
            if joined.startswith('॥'):
                section['title'] = joined.strip('॥ ').strip()
                section['id'] = slug(section['title'])
                title_lines = len(block)
            else:
                section['invocation'].extend(texts)
            continue
        if centred:
            if pending is not None:
                section['blocks'].append(pending)
                pending = None
            kind = 'closing' if joined.startswith('॥') else 'heading'
            section['blocks'].append({'kind': kind, 'lines': [t.strip('॥ ').strip() for t in texts] if kind == 'closing' else texts, 'page': block[0]['page']})
            continue
        if pending is not None and texts[0].startswith('‡'):
            section['blocks'].append(pending)
            pending = None
        entry = pending or {'kind': 'verse', 'lines': [], 'page': block[0]['page']}
        if pending is not None:
            MERGES.append((section['title'], block[0]['page'], len(entry['lines']), len(texts), entry['lines'][0][:40], texts[0][:40]))
        entry['lines'].extend(texts)
        if any(l['skt'] for l in block):
            entry['lang'] = 'sa'
        last = block[-1]
        end = VERSE_END.search(entry['lines'][-1])
        at_page_bottom = last is lines[-1] or last['page'] != lines[lines.index(last) + 1]['page']
        if end:
            entry['n'] = int(end.group(1) or end.group(2))
            entry['lines'][-1] = VERSE_END.sub(' ॥' if end.group(2) else '', entry['lines'][-1]).strip()
        if entry['lines'][0].startswith('‡'):
            entry['marked'] = True
            entry['lines'][0] = entry['lines'][0][1:].strip()
        open_verse = not end and at_page_bottom and last is not lines[-1] and last['y'] > 560 and not joined.rstrip().endswith('॥')
        if open_verse:
            pending = entry
            continue
        pending = None
        section['blocks'].append(entry)
    if pending is not None:
        section['blocks'].append(pending)
    kept = len(section['invocation']) + title_lines + sum(len(b['lines']) for b in section['blocks'])
    if kept != len(lines):
        raise ValueError(f'{section["title"]}: {len(lines)} lines in the book but only {kept} kept')
    tidy_numbers(section)
    return section


def tidy_numbers(section):
    blocks = section['blocks']
    index = 1
    while index < len(blocks) - 1:
        before, block, after = blocks[index - 1], blocks[index], blocks[index + 1]
        loose = block['kind'] == 'verse' and 'n' not in block and not block['lines'][0].startswith('(')
        if loose and 'n' in before and after.get('n') == before['n'] + 1 and not after.get('marked'):
            NOTES.append(('paragraph joined to the verse after it', section['title'], after['n'], block['lines'][0][:40]))
            after['lines'] = block['lines'] + [''] + after['lines']
            del blocks[index]
            continue
        index += 1
    numbered = [b for b in blocks if 'n' in b]
    for index in range(1, len(numbered) - 1):
        if numbered[index]['n'] == numbered[index - 1]['n'] and numbered[index + 1]['n'] == numbered[index]['n'] + 2:
            NOTES.append(('number printed twice in the book, corrected', section['title'], numbered[index]['n'], numbered[index]['lines'][0][:40]))
            numbered[index]['n'] += 1


def main():
    pdf_path, out_path, index_path = sys.argv[1], sys.argv[2], sys.argv[3]
    dump_path = sys.argv[4] if len(sys.argv) > 4 else None
    doc = pymupdf.open(pdf_path)
    pages = [page_lines(page) for page in doc]
    starts = [i for i, lines in enumerate(pages) if i >= 4 and lines and lines[0]['text'] == 'śrīḥ']
    if len(starts) != len(TITLES_TA):
        found = [(i + 1, ' | '.join(l['text'] for l in pages[i][:4])) for i in starts]
        raise ValueError(f'expected {len(TITLES_TA)} sections, found {len(starts)}: {found}')
    sections = []
    for index, start in enumerate(starts):
        end = starts[index + 1] if index + 1 < len(starts) else len(pages)
        lines = [line for page in pages[start:end] for line in page]
        sections.append(build_section(index, lines))
    data = {
        'source': {'title': 'nityānusandhānam (vaḍagalai sampradāyam)', 'preparedBy': 'Sunder Kidambi', 'site': 'prapatti.com', 'url': 'https://www.prapatti.com', 'pages': len(pages)},
        'sections': [{k: v for k, v in s.items()} for s in sections],
    }
    for section in data['sections']:
        for block in section['blocks']:
            block.pop('page', None)
    with open(out_path, 'w', encoding='utf-8', newline='\n') as handle:
        json.dump(data, handle, ensure_ascii=False, separators=(',', ':'))
    index = [{'id': s['id'], 'title': s['title'], 'titleTa': s['titleTa'], 'verses': sum('n' in b for b in s['blocks']) or sum(b['kind'] == 'verse' for b in s['blocks'])} for s in sections]
    with open(index_path, 'w', encoding='utf-8', newline='\n') as handle:
        json.dump(index, handle, ensure_ascii=False, indent=2)
        handle.write('\n')
    if dump_path:
        with open(dump_path, 'w', encoding='utf-8', newline='\n') as handle:
            for number, section in enumerate(sections, start=1):
                handle.write(f'\n######## {number}. {section["title"]}  [{section["id"]}]  p{section["page"]}  {section["titleTa"]}\n')
                handle.write('  invocation: ' + ' / '.join(section['invocation']) + '\n')
                for block in section['blocks']:
                    tag = block['kind'] + (f' {block["n"]}' if 'n' in block else '') + (' MARK' if block.get('marked') else '') + (' sa' if block.get('lang') else '')
                    handle.write(f'--- {tag}\n')
                    for line in block['lines']:
                        handle.write('    ' + line + '\n')
    for text, count in LEFT_OUT.most_common():
        print('left out:', count, repr(text))
    for note in NOTES:
        print('note:', note)
    for merge in MERGES:
        print('joined across pages:', merge)
    letters = collections.Counter(ch for s in sections for b in s['blocks'] for line in b['lines'] for ch in line)
    print('sections', len(sections), '| blocks', sum(len(s['blocks']) for s in sections), '| characters', sum(letters.values()))
    print('alphabet:', ''.join(sorted(letters)))
    for number, section in enumerate(sections, start=1):
        verses = [b for b in section['blocks'] if b['kind'] == 'verse']
        numbers = [b['n'] for b in verses if 'n' in b]
        print(f'{number:2d} p{section["page"]:3d} {section["title"]:55s} verses {len(verses):3d} numbered {len(numbers):3d} headings {sum(b["kind"] == "heading" for b in section["blocks"]):2d} closing {sum(b["kind"] == "closing" for b in section["blocks"])} | {numbers[:3]}..{numbers[-2:]}')


main()
