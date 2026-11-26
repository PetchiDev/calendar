"""Parse the Sri Vaishnava Calendar PDF into raw structured JSON.

Usage: python -I scripts/extract_calendar.py <calendar.pdf> <out_dir>
"""
import json
import re
import site
import sys
from datetime import date, timedelta

sys.path.append(site.getusersitepackages())
import fitz  # noqa: E402

sys.stdout.reconfigure(encoding='utf-8')

MONTHS = {m: i + 1 for i, m in enumerate(
    'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
INK_RED = 0xa3201a
BADGES = {'T': 'tirumala', 'S': 'srirangam', 'K': 'kanchi', 'D': 'other'}


def spans_of(page):
    out = []
    for b in page.get_text('dict')['blocks']:
        if b['type'] != 0:
            continue
        for l in b['lines']:
            for s in l['spans']:
                if not s['text']:
                    continue
                font = s['font'].split('+')[-1]
                out.append({
                    't': s['text'], 'x': s['bbox'][0], 'y': s['bbox'][1],
                    'x1': s['bbox'][2], 'by': s['origin'][1], 'f': font,
                    'z': round(s['size'], 1), 'c': s['color'],
                })
    return out


def to_lines(spans, tol=3.6):
    spans = sorted(spans, key=lambda s: (round(s['by'], 1), s['x']))
    lines = []
    for s in spans:
        for l in reversed(lines[-3:]):
            if abs(l['by'] - s['by']) <= tol:
                l['spans'].append(s)
                break
        else:
            lines.append({'by': s['by'], 'spans': [s]})
    for l in lines:
        l['spans'].sort(key=lambda s: s['x'])
        l['text'] = ''.join(s['t'] for s in l['spans']).strip()
    return lines


def clean(text):
    text = re.sub(r'\s+', ' ', text).strip()
    return text.replace(' ,', ',').replace(' .', '.')


def parse_short_date(text, start, end):
    m = re.search(r'([0-9]{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)', text)
    if not m:
        return None
    day, mon = int(m[1]), MONTHS[m[2]]
    for year in range(start.year, end.year + 1):
        try:
            d = date(year, mon, day)
        except ValueError:
            continue
        if start - timedelta(days=45) <= d <= end + timedelta(days=45):
            return d.isoformat()
    return None


def parse_header(spans):
    h = {}
    for s in spans:
        if 'SemiBold' in s['f'] and 'Hind' in s['f'] and s['z'] >= 24:
            h['name_ta'] = s['t'].strip()
        elif 'Marcellus' in s['f'] and s['z'] >= 20 and s['y'] < 100:
            h['name_en'] = s['t'].strip()
        elif 'varusham' in s['t']:
            parts = s['t'].split('varusham')
            h['varusham_ta'] = parts[0].strip()
            h['varusham_en'] = parts[1].replace('·', '').strip()
    head = ' '.join(l['text'] for l in to_lines([s for s in spans if s['y'] < 105]))
    m = re.search(r'(\d{1,2} \w{3})(?: (\d{4}))? – (\d{1,2} \w{3}) (\d{4})', head)
    end_year = int(m[4])
    end = date(end_year, MONTHS[m[3].split()[1]], int(m[3].split()[0]))
    start_year = int(m[2]) if m[2] else end_year
    start = date(start_year, MONTHS[m[1].split()[1]], int(m[1].split()[0]))
    if start > end:
        start = date(end_year - 1, start.month, start.day)
    h['start'], h['end'] = start.isoformat(), end.isoformat()
    m = re.search(r'Lunar month: (.+?)(?: Nakshatram|$)', head)
    h['lunar'] = clean(m[1]) if m else ''
    return h, start, end


def parse_grid(page, start, end):
    spans = spans_of(page)
    nums = [s for s in spans if 'Marcellus' in s['f'] and s['z'] == 21.0 and s['t'].strip().isdigit()]
    day_heads = sorted({round(s['x']) for s in spans if 'Marcellus' in s['f'] and s['z'] == 11.0})
    col_w = (day_heads[-1] - day_heads[0]) / 6
    col_x = [day_heads[0] + i * col_w for i in range(7)]
    ys = sorted({round(s['y']) for s in nums})
    rows = []
    for y in ys:
        if not rows or y - rows[-1] > 8:
            rows.append(y)
    legend_y = min((s['y'] for s in spans if s['t'].strip() == 'Tirumala' and s['y'] > 700), default=805)
    key_y = min((s['y'] for s in spans if s['t'].strip().startswith('KEY DAYS')), default=legend_y)
    cells = []
    for n in nums:
        col = min(range(7), key=lambda i: abs(col_x[i] - n['x']))
        row = min(range(len(rows)), key=lambda i: abs(rows[i] - n['y']))
        x0, x1 = col_x[col] - 8, col_x[col] + col_w - 8
        y0 = rows[row] - 3
        y1 = rows[row + 1] - 3 if row + 1 < len(rows) else key_y - 2
        inside = [s for s in spans if x0 <= s['x'] < x1 and y0 <= s['y'] < y1 and s is not n]
        lines = to_lines(inside, tol=4.5)
        cell = {'num': int(n['t']), 'num_red': n['c'] == INK_RED, 'col': col, 'row': row,
                'date': None, 'nak_ta': '', 'nak_en': '', 'tithi': '', 'tamil_num': '',
                'notes': [], 'badged': [], 'major': [], 'azhwar': []}
        pending = None
        for l in lines:
            ss = l['spans']
            first = ss[0]
            txt = l['text']
            dm = re.search(r'([0-9]{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))', txt)
            if dm and cell['date'] is None and any('Mono' in s['f'] and s['z'] == 8.4 for s in ss):
                cell['date'] = parse_short_date(dm[1], start, end)
                cell['tamil_num'] = ''.join(s['t'] for s in ss if 'Hind' in s['f']).strip()
                pending = None
                continue
            if 'Hind' in first['f'] and first['z'] == 11.0:
                cell['nak_ta'] = txt
                continue
            if 'Mono' in first['f'] and first['z'] == 7.4 and '·' in txt:
                a, b = txt.split('·', 1)
                cell['nak_en'], cell['tithi'] = a.strip(), b.strip()
                continue
            if 'Mono-Medium' in first['f'] and first['z'] <= 7 and first['t'].strip() in BADGES:
                pending = {'badge': first['t'].strip(), 'text': clean(''.join(s['t'] for s in ss[1:]))}
                cell['badged'].append(pending)
                continue
            if 'Mono' in first['f'] and first['c'] == 0x1d6c71:
                if cell['notes'] and cell['notes'][-1].endswith('·'):
                    cell['notes'][-1] += ' ' + txt
                else:
                    cell['notes'].append(txt)
                pending = None
                continue
            if first['c'] == INK_RED and 'SemiBold' in first['f']:
                pending = {'text': txt}
                cell['major'].append(pending)
                continue
            if 'Italic' in first['f']:
                pending = {'text': txt}
                cell['azhwar'].append(pending)
                continue
            if pending is not None:
                pending['text'] = clean(pending['text'] + ' ' + txt)
            else:
                cell.setdefault('other', []).append(txt)
        cells.append(cell)
    return sorted(cells, key=lambda c: c['num'])


def parse_significance(page, start, end):
    spans = [s for s in spans_of(page) if s['y'] > 105]
    box = next((s for s in spans if s['t'].strip().startswith('DIVYA DESAM OF THE MONTH')), None)
    cards_top = min((s['y'] for s in spans if s['t'].strip().startswith('THIS MONTH')), default=340)
    title_candidates = [s for s in spans if s['t'].strip().startswith(('Srirangam ·', 'Kanchi ·', 'Tirumala ·'))]
    cards_y = min((s['y'] for s in title_candidates), default=cards_top - 40) - 3
    through_y = min((s['y'] for s in spans if s['t'].strip().startswith('THROUGH THE MONTH')), default=700)
    azhwar_ys = [s['y'] for s in spans if s['t'].strip().startswith('AZHWARS')]
    foot_y = min([through_y] + azhwar_ys)

    out = {'title': '', 'subtitle': '', 'body': '', 'divya_desam': {}, 'temples': {}, 'through': [], 'azhwars': []}
    box_x = box['x'] - 32 if box else 700

    left = [s for s in spans if s['x'] < box_x and s['y'] < cards_y]
    for l in to_lines(left):
        first = l['spans'][0]
        marc = [s for s in l['spans'] if 'Marcellus' in s['f']]
        if marc and marc[0]['z'] >= 16 and first['c'] != INK_RED and not out['title']:
            out['title'] = ''.join(s['t'] for s in marc).strip()
        elif marc and first['c'] == INK_RED and not out['subtitle']:
            out['subtitle'] = l['text']
        elif 'Literata' in first['f']:
            out['body'] = clean(out['body'] + ' ' + l['text'])

    if box:
        d = {'name': '', 'near': '', 'perumal': '', 'thayar': '', 'mangalasasanam': '', 'body': ''}
        cur = None
        for l in to_lines([s for s in spans if s['x'] >= box_x and s['y'] < cards_y and s['y'] > box['y'] + 4]):
            first = l['spans'][0]
            label = first['t'].strip()
            if 'Marcellus' in first['f'] and not d['name']:
                d['name'] = ''.join(s['t'] for s in l['spans'] if 'Marcellus' in s['f']).strip()
                d['near'] = clean(''.join(s['t'] for s in l['spans'] if 'Marcellus' not in s['f']))
                cur = None
            elif label in ('PERUMAL', 'THAYAR', 'MANGALASASANAM'):
                cur = label.lower()
                d[cur] = clean(''.join(s['t'] for s in l['spans'][1:]))
            elif 'Mono' not in first['f'] and first['x'] > box_x + 60 and cur in ('perumal', 'thayar', 'mangalasasanam') and not d['body']:
                d[cur] = clean(d[cur] + ' ' + l['text'])
            else:
                cur = 'body'
                d['body'] = clean(d['body'] + ' ' + l['text'])
        out['divya_desam'] = d

    cols = [('srirangam', 0, 395), ('kanchi', 395, 770), ('tirumala', 770, 1200)]
    for key, a, b in cols:
        card = {'title': '', 'info': '', 'this_month': [], 'did_you_know': '', 'and_also': '', 'lore': ''}
        cur = 'head'
        for l in to_lines([s for s in spans if a <= s['x'] < b and cards_y <= s['y'] < foot_y - 4]):
            label = l['text'].strip()
            first = l['spans'][0]
            if label == 'THIS MONTH':
                cur = 'this_month'
            elif label.startswith('DID YOU KNOW'):
                cur = 'did_you_know'
            elif label == 'AND ALSO':
                cur = 'and_also'
            elif label == 'TEMPLE LORE':
                cur = 'lore'
            elif cur == 'head':
                if 'Marcellus' in first['f']:
                    card['title'] = clean(card['title'] + ' ' + label)
                else:
                    card['info'] = clean(card['info'] + ' ' + label)
            elif cur == 'this_month':
                d = parse_short_date(label, start, end)
                if d and 'Mono' in first['f']:
                    txt = clean(''.join(s['t'] for s in l['spans'][1:]))
                    card['this_month'].append({'date': d, 'text': txt})
                elif card['this_month']:
                    card['this_month'][-1]['text'] = clean(card['this_month'][-1]['text'] + ' ' + label)
            else:
                card[cur] = clean(card[cur] + ' ' + label)
        out['temples'][key] = card

    foot = [s for s in spans if s['y'] >= foot_y - 2]
    az_x = min((s['x'] for s in spans if s['t'].strip().startswith('AZHWARS')), default=690) - 22
    mid = az_x / 2 - 2
    for col_x0, col_x1 in ((0, mid), (mid, az_x)):
        cur = None
        for l in to_lines([s for s in foot if col_x0 <= s['x'] < col_x1]):
            first = l['spans'][0]
            if l['text'].startswith('THROUGH THE MONTH'):
                continue
            if 'SemiBold' in first['f']:
                dates = clean(''.join(s['t'] for s in l['spans'] if 'Mono' in s['f']))
                name = clean(''.join(s['t'] for s in l['spans'] if 'Mono' not in s['f']))
                cur = {'title': name, 'dates': dates, 'body': ''}
                out['through'].append(cur)
            elif cur is not None:
                cur['body'] = clean(cur['body'] + ' ' + l['text'])
    for l in to_lines([s for s in foot if s['x'] >= az_x]):
        if l['text'].startswith('AZHWARS'):
            continue
        ss = l['spans']
        d = parse_short_date(ss[0]['t'], start, end)
        if not d:
            continue
        name = clean(''.join(s['t'] for s in ss if 'SemiBold' in s['f']))
        star = clean(''.join(s['t'] for s in ss[1:] if 'SemiBold' not in s['f']))
        out['azhwars'].append({'date': d, 'name': name, 'star': star})
    return out


def parse_daybyday(pages, start, end):
    days = []
    cur = None
    item = None
    ek_item = None
    for page in pages:
        spans = spans_of(page)
        heading = [s for s in spans if s['t'].strip() == 'Day by day']
        top = (heading[0]['y'] + 20) if heading else 108
        spans = [s for s in spans if s['y'] >= top]
        w = page.rect.width
        for a, b in ((0, w * 0.335), (w * 0.335, w * 0.655), (w * 0.655, w)):
            col = [s for s in spans if a <= s['x'] < b]
            heads = [s for s in col if s['f'] == 'Literata-SemiBold' and s['z'] == 14.2 and s['t'].strip().isdigit()]
            head_lines = []
            body = []
            for s in col:
                near = next((h for h in heads if abs(s['by'] - h['by']) < 6), None)
                if near is not None:
                    head_lines.append((near, s))
                else:
                    body.append(s)
            events = [('head', h['by'], h) for h in heads] + [('line', l['by'], l) for l in to_lines(body)]
            events.sort(key=lambda e: e[1])
            for kind, _, payload in events:
                if kind == 'head':
                    hs = sorted([s for n, s in head_lines if n is payload], key=lambda s: s['x'])
                    text = ''.join(s['t'] for s in hs if s is not payload)
                    d = parse_short_date(text, start, end)
                    nak = clean(''.join(s['t'] for s in hs if 'Hind' in s['f'] and s['t'].strip()))
                    after = text.split('·')[-1] if '·' in text else ''
                    if cur is not None and cur['date'] == d:
                        continue
                    cur = {'num': int(payload['t']), 'date': d, 'nak_ta': nak, 'tithi': clean(after),
                           'red': payload['c'] == INK_RED, 'items': []}
                    days.append(cur)
                    item = None
                    ek_item = None
                    continue
                if cur is None:
                    continue
                l = payload
                ss = l['spans']
                first = ss[0]
                txt = l['text']
                ftxt = first['t'].strip()
                if 'Mono-Medium' in first['f'] and first['z'] <= 7 and ftxt in BADGES:
                    rest = ss[1:]
                    title = clean(''.join(s['t'] for s in rest if 'SemiBold' in s['f']))
                    desc = clean(''.join(s['t'] for s in rest if 'SemiBold' not in s['f']))
                    item = {'kind': 'badged', 'badge': ftxt, 'title': title, 'body': desc}
                    cur['items'].append(item)
                elif ftxt.startswith('THIRUNAKSHATRAM'):
                    mono = [s for s in ss if 'Mono' in s['f']]
                    loc = clean(''.join(s['t'] for s in mono).replace('THIRUNAKSHATRAM', ''))
                    item = {'kind': 'thirunakshatram', 'location': loc, 'segments': []}
                    cur['items'].append(item)
                    for s in ss:
                        if 'Mono' not in s['f']:
                            item['segments'].append({'b': 'SemiBold' in s['f'], 't': s['t']})
                elif ftxt.startswith('Ekadasi tithi') and ek_item:
                    ek_item['tithi_window'] = clean(txt.replace('Ekadasi tithi', ''))
                    item = ek_item
                elif ftxt == 'Parana' and first['z'] <= 8.3 and ek_item:
                    ek_item['parana'] = clean(txt.replace('Parana', '', 1))
                    item = ek_item
                elif txt.startswith('Parana ') and first['c'] == 0x1d6c71:
                    teal = clean(''.join(s['t'] for s in ss if s['c'] == 0x1d6c71))
                    rest = clean(''.join(s['t'] for s in ss if s['c'] != 0x1d6c71))
                    item = {'kind': 'parana', 'window': teal.replace('Parana', '').strip(), 'body': rest}
                    cur['items'].append(item)
                elif any(s['t'].strip() in ('fast today', 'fast') for s in ss) and 'SemiBold' in first['f']:
                    title = clean(''.join(s['t'] for s in ss if 'SemiBold' in s['f']))
                    item = {'kind': 'ekadasi', 'title': title, 'body': ''}
                    ek_item = item
                    cur['items'].append(item)
                elif 'SemiBold' in first['f'] and first['c'] == INK_RED:
                    title = clean(''.join(s['t'] for s in ss if 'SemiBold' in s['f']))
                    desc = clean(''.join(s['t'] for s in ss if 'SemiBold' not in s['f']))
                    item = {'kind': 'major', 'title': title, 'body': desc}
                    cur['items'].append(item)
                elif 'Mono' in first['f'] and first['z'] <= 8.2:
                    item = None
                    cur['items'].append({'kind': 'pill', 'text': txt})
                elif 'Literata' in first['f'] and first['c'] == 0x5a5f82:
                    if item and item.get('kind') == 'note':
                        item['body'] = clean(item['body'] + ' ' + txt)
                    else:
                        item = {'kind': 'note', 'body': txt}
                        cur['items'].append(item)
                elif item and item['kind'] == 'thirunakshatram':
                    for k, s in enumerate(ss):
                        item['segments'].append({'b': 'SemiBold' in s['f'], 't': (' ' if k == 0 else '') + s['t']})
                elif item and 'body' in item:
                    item['body'] = clean(item['body'] + ' ' + txt)
                else:
                    item = {'kind': 'plain', 'body': txt, 'first_font': first['f'], 'color': hex(first['c'])}
                    cur['items'].append(item)
    return days


def parse_ekadasi_key(page, start, end):
    spans = spans_of(page)
    legend_y = min((s['y'] for s in spans if s['t'].strip() == 'Tirumala' and s['y'] > 700), default=805)
    head = [s for s in spans if s['t'].strip().startswith('KEY DAYS')]
    key_days = []
    if head:
        region = [s for s in spans if head[0]['y'] + 4 < s['y'] < legend_y - 2]
        xs = sorted(s['x'] for s in region if 'Mono' in s['f'] and re.match(r'\d{1,2} \w{3}', s['t'].strip()))
        cols = []
        for x in xs:
            if not cols or x - cols[-1] > 40:
                cols.append(x)
        for i, x in enumerate(cols):
            x1 = cols[i + 1] if i + 1 < len(cols) else 10000
            cur = None
            for l in to_lines([s for s in region if x - 2 <= s['x'] < x1 - 2]):
                ss = l['spans']
                d = parse_short_date(ss[0]['t'], start, end)
                if d:
                    badge = next((s['t'].strip() for s in ss[1:] if 'Mono-Medium' in s['f'] and s['z'] <= 7), None)
                    txt = clean(''.join(s['t'] for s in ss[1:] if not ('Mono-Medium' in s['f'] and s['z'] <= 7)))
                    cur = {'date': d, 'badge': badge, 'text': txt}
                    key_days.append(cur)
                elif cur is not None:
                    cur['text'] = clean(cur['text'] + ' ' + l['text'])
    key_days.sort(key=lambda k: k['date'])
    ek = []
    ek_head = [s for s in spans if s['t'].strip().startswith('EKADASI THIS MONTH')]
    if ek_head:
        h = ek_head[0]
        bottom = head[0]['y'] if head and head[0]['y'] > h['y'] else legend_y
        region = [s for s in spans if s['x'] >= h['x'] - 6 and h['y'] + 4 < s['y'] < bottom - 2]
        cur = None
        for l in to_lines(region):
            first = l['spans'][0]
            if 'Mono' in first['f'] and cur is not None:
                cur['detail'] = clean(cur['detail'] + ' ' + l['text'])
            elif 'SemiBold' in first['f'] or 'Literata' in first['f']:
                cur = {'name': l['text'], 'detail': ''}
                ek.append(cur)
    return ek, key_days


def main():
    pdf, out = sys.argv[1:3]
    doc = fitz.open(pdf)
    idx = [i for i, p in enumerate(doc) if 'DAYS ·' in p.get_text('text') and 'CALENDAR' in p.get_text('text')]
    months = []
    for n, i in enumerate(idx):
        stop = idx[n + 1] if n + 1 < len(idx) else len(doc)
        spans = spans_of(doc[i])
        head, start, end = parse_header(spans)
        days_label = next(s['t'] for s in spans if 'DAYS ·' in s['t'])
        grid = parse_grid(doc[i], start, end)
        sig = parse_significance(doc[i + 1], start, end)
        dbd = parse_daybyday([doc[j] for j in range(i + 2, stop)], start, end)
        ek, key = parse_ekadasi_key(doc[i], start, end)
        months.append({**head, 'days': int(days_label.split()[0]), 'pages': [i + 1, stop], 'grid': grid,
                       'significance': sig, 'daybyday': dbd, 'ekadasi': ek, 'key_days': key})
    with open(f'{out}/raw_calendar.json', 'w', encoding='utf-8') as f:
        json.dump(months, f, ensure_ascii=False, indent=1)
    for m in months:
        print(m['name_en'], m['start'], m['end'], m['days'], 'grid', len(m['grid']), 'dbd', len(m['daybyday']),
              'key', len(m['key_days']), 'ek', len(m['ekadasi']), 'dd', m['significance']['divya_desam'].get('name'))
    seen = set()
    for pi, p in enumerate(doc):
        for im in p.get_images(full=True):
            if im[0] in seen:
                continue
            seen.add(im[0])
            print('image', pi, 'xref', im[0], 'smask', im[1], im[2], im[3])
            info = doc.extract_image(im[0])
            with open(f'{out}/img_{im[0]}.{info["ext"]}', 'wb') as f:
                f.write(info['image'])
            if im[1]:
                pm = fitz.Pixmap(doc, im[0])
                mask = fitz.Pixmap(doc, im[1])
                try:
                    fitz.Pixmap(pm, mask).save(f'{out}/img_{im[0]}_alpha.png')
                except Exception as e:
                    print('alpha fail', e)


if __name__ == '__main__':
    main()
