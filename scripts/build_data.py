"""Turn the raw PDF parse into the app's JSON data files.

Usage: python -I scripts/build_data.py <raw_calendar.json>
Writes src/data/*.json and scripts/i18n/en-strings.json.
Tamil text is merged from scripts/i18n/ta.json and ta-extra.json.
"""
import json
import os
import re
import sys
from datetime import date, timedelta

sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'src', 'data')
I18N = os.path.join(ROOT, 'scripts', 'i18n')
SOURCE = 'Sri Vaishnava Calendar 2026–28'
BADGE_TEMPLE = {'T': 'tirumala', 'S': 'srirangam', 'K': 'kanchi'}

D_PREFIX = [
    ('Sholingur', 'sholingur'), ('Thirukkurungudi', 'thirukkurungudi'), ('Tiruchanoor', 'tiruchanoor'),
    ('Ahobilam', 'ahobilam'), ('Thiruvallur', 'thiruvallur'), ('Thirunangur', 'thirunangur'),
    ('Thirukannapuram', 'thirukkannapuram'), ('Kumbakonam', 'kumbakonam'), ('Thirumohur', 'thirumohur'),
    ('Thiruvallikeni', 'thiruvallikeni'), ('Srivilliputhur', 'srivilliputhur'), ('Madurai', 'azhagar-kovil'),
    ('Sriperumbudur', 'sriperumbudur'), ('Azhwar Thirunagari', 'azhwar-thirunagari'),
    ('Azhagar Kovil', 'azhagar-kovil'),
]

NAK_FALLBACK = {}


def load_translations():
    table = {}
    for name in ('ta.json', 'ta-extra.json'):
        path = os.path.join(I18N, name)
        if os.path.exists(path):
            with open(path, encoding='utf-8') as f:
                table.update(json.load(f))
    return table


def split_sentences(text):
    return [s for s in re.split(r'(?<=[.!?])\s+', text.strip()) if s]


class Strings:
    def __init__(self, table):
        self.table = table
        self.seen = {}
        self.missing = 0

    def ta(self, text, sentence_level=False):
        if not text:
            return ''
        if sentence_level:
            return ' '.join(self.ta(s) for s in split_sentences(text))
        self.seen[text] = True
        if text in self.table:
            return self.table[text]
        self.missing += 1
        return ''


def classify(title, kind):
    t = title.lower()
    if kind == 'thirunakshatram':
        return 'Thirunakshatram'
    if 'vaikunta' in t or 'paramapada vasal' in t:
        return 'Vaikunta Ekadasi'
    if kind == 'ekadasi' or 'ekadasi' in t:
        return 'Ekadasi'
    if re.search(r'garuda (sev|vahan)', t):
        return 'Garuda Sevai'
    if 'pavitrotsav' in t:
        return 'Pavitrotsavam'
    if 'teppotsav' in t or 'theppotsav' in t:
        return 'Teppotsavam'
    if re.search(r'\bther\b|therottam|\btheru\b|rathotsav', t):
        return 'Rathotsavam'
    if 'brahmotsav' in t:
        return 'Brahmotsavam'
    if kind == 'major':
        return 'Festival'
    return 'Other'


SKIP_VAHANAM = re.compile(
    r'ankurarpanam|dwajarohanam|dwajavarohanam|chakrasnanam|srivari|brahmotsavam|day \d|close|'
    r'rathotsavam|pandiri$', re.I)


def vahanam_of(title):
    if not re.search(r'brahmotsav|vahanam|prabhai', title, re.I):
        return ''
    parts = [p.strip() for p in title.split('·')]
    found = []
    for p in parts:
        if re.search(r'Vahanam|Prabhai|Prabha$', p) or (
                'Srivari Brahmotsavam' in title and not SKIP_VAHANAM.search(p)):
            found.append(p)
        elif 'Pandiri' in p or 'Sarvabhoopala' in p:
            found.append(p)
    return ' · '.join(found)


def d_temples(title):
    head = title.split(':')[0]
    if head.startswith('Ahobilam, Sholingur'):
        return ['ahobilam', 'sholingur']
    for prefix, tid in D_PREFIX:
        if head.startswith(prefix):
            return [tid]
    return []


def strip_prefix(title):
    if ':' in title and d_temples(title):
        return title.split(':', 1)[1].strip()
    return title


def persons_of(item):
    text = ''
    names = []
    cur = None
    for seg in item['segments']:
        if seg['b']:
            cur = {'name': re.sub(r'\s+', ' ', seg['t']).strip(), 'bio': ''}
            names.append(cur)
        elif cur is not None:
            cur['bio'] += seg['t']
    for p in names:
        p['bio'] = re.sub(r'\s+', ' ', p['bio']).strip().lstrip(':').strip()
    return names


def dash_body(body):
    return re.sub(r'^[—–-]\s*', '', body or '').strip()


def main():
    with open(sys.argv[1], encoding='utf-8') as f:
        raw = json.load(f)
    with open(os.path.join(ROOT, 'scripts', 'temples.seed.json'), encoding='utf-8') as f:
        seed = json.load(f)

    strings = Strings(load_translations())

    nak_map = {}
    for m in raw:
        for c in m['grid']:
            if c['nak_ta'] and c['nak_en']:
                nak_map[c['nak_ta']] = c['nak_en']

    days, events, months = [], [], []
    counter = 0

    for mi, m in enumerate(raw):
        start = date.fromisoformat(m['start'])
        month_id = f"{m['name_en'].lower()}-{start.year}"
        grid_by_num = {c['num']: c for c in m['grid']}
        for d in m['daybyday']:
            iso = (start + timedelta(days=d['num'] - 1)).isoformat()
            assert iso == d['date'], (iso, d['date'])
            cell = grid_by_num.get(d['num'], {})
            nak_ta = d['nak_ta'] or cell.get('nak_ta', '')
            nak_en = cell.get('nak_en') or nak_map.get(nak_ta, '')
            assert nak_en, iso
            tamil_date = {'month': m['name_en'], 'month_ta': m['name_ta'], 'day': d['num']}
            day = {
                'date': iso, 'month_id': month_id, 'tamil_month': m['name_en'], 'tamil_month_ta': m['name_ta'],
                'tamil_day': d['num'], 'nakshatram': nak_en, 'nakshatram_ta': nak_ta, 'tithi': d['tithi'],
                'utsavam': bool(d['red']), 'note_en': '', 'note_ta': '', 'tags': [], 'parana': '', 'parana_note_en': '',
                'parana_note_ta': '', 'ekadasi': False, 'pournami': False, 'amavasai': False, 'thiruvonam': False,
                'thirunakshatram': False, 'major': False, 'thiruppavai': 0,
            }
            for item in d['items']:
                kind = item['kind']
                if kind == 'pill':
                    text = item['text']
                    if 'Pournami' in text:
                        day['pournami'] = True
                    if 'Amavasai' in text:
                        day['amavasai'] = True
                    if 'Thiruvonam vratham' in text:
                        day['thiruvonam'] = True
                    tp = re.search(r'Thiruppavai ([0-9]+)', text)
                    if tp:
                        day['thiruppavai'] = int(tp[1])
                    for tag in ('Thai Velli', 'Adi Velli', 'Purattasi Sani'):
                        if tag in text:
                            day['tags'].append(tag)
                elif kind == 'note':
                    day['note_en'] = (day['note_en'] + ' ' + item['body']).strip()
                elif kind == 'parana':
                    day['parana'] = item['window']
                    day['parana_note_en'] = item['body']
                elif kind == 'thirunakshatram':
                    day['thirunakshatram'] = True
                    for person in persons_of(item):
                        counter += 1
                        events.append({
                            'event_id': f'evt_{counter:04d}', 'temple_id': None, 'date': iso, 'tamil_date': tamil_date,
                            'tithi': d['tithi'], 'nakshatram': nak_en, 'event_type': 'Thirunakshatram',
                            'title_en': person['name'], 'title_ta': strings.ta(person['name']),
                            'description_en': person['bio'], 'description_ta': strings.ta(person['bio']),
                            'schedule': [], 'vahanam': '', 'live_stream_url': '', 'major': False,
                            'location': item.get('location', ''), 'location_ta': strings.ta(item.get('location', '')),
                            'source': SOURCE,
                        })
                else:
                    if kind == 'plain':
                        parts = re.split(r'\s+—\s+', item['body'], maxsplit=1)
                        title = parts[0].strip()
                        body = parts[1].strip() if len(parts) > 1 else ''
                        kind_eff = 'major'
                    else:
                        title = item.get('title', '')
                        body = dash_body(item.get('body'))
                        kind_eff = kind
                    temples = [None]
                    if kind_eff == 'badged':
                        b = item['badge']
                        if b in BADGE_TEMPLE:
                            temples = [BADGE_TEMPLE[b]]
                        else:
                            temples = d_temples(title) or [None]
                    disp_title = strip_prefix(title) if kind_eff == 'badged' else title
                    etype = classify(title, kind_eff)
                    schedule = []
                    if kind_eff == 'ekadasi':
                        day['ekadasi'] = True
                        if item.get('tithi_window'):
                            schedule.append({'time': item['tithi_window'], 'activity': 'Ekadasi tithi'})
                        if item.get('parana'):
                            schedule.append({'time': item['parana'], 'activity': 'Parana'})
                    major = kind_eff == 'major' or etype == 'Vaikunta Ekadasi'
                    if major:
                        day['major'] = True
                    for tid in temples:
                        counter += 1
                        events.append({
                            'event_id': f'evt_{counter:04d}', 'temple_id': tid, 'date': iso, 'tamil_date': tamil_date,
                            'tithi': d['tithi'], 'nakshatram': nak_en, 'event_type': etype,
                            'title_en': disp_title, 'title_ta': strings.ta(disp_title),
                            'description_en': body, 'description_ta': strings.ta(body),
                            'schedule': schedule, 'vahanam': vahanam_of(title), 'live_stream_url': '',
                            'major': major, 'location': '', 'source': SOURCE,
                        })
            day['note_ta'] = strings.ta(day['note_en'], sentence_level=True)
            day['parana_note_ta'] = strings.ta(day['parana_note_en'], sentence_level=True)
            for tag in day['tags']:
                strings.ta(tag)
            days.append(day)

        sig = m['significance']
        dd = sig['divya_desam']
        m['lunar'] = re.match(r'[A-Za-z]+(?: → [A-Za-z]+)?', m['lunar'])[0]
        temple_cards = {}
        for key, card in sig['temples'].items():
            temple_cards[key] = {
                'title_en': card['title'], 'title_ta': strings.ta(card['title']),
                'info_en': card['info'], 'info_ta': strings.ta(card['info']),
                'did_you_know_en': card['did_you_know'], 'did_you_know_ta': strings.ta(card['did_you_know']),
                'and_also_en': card['and_also'], 'and_also_ta': strings.ta(card['and_also']),
                'lore_en': card['lore'], 'lore_ta': strings.ta(card['lore']),
            }
        months.append({
            'month_id': month_id, 'name_en': m['name_en'], 'name_ta': m['name_ta'], 'start': m['start'], 'end': m['end'],
            'days': m['days'], 'varusham_en': m['varusham_en'], 'varusham_ta': m['varusham_ta'], 'lunar': m['lunar'], 'lunar_ta': strings.ta(m['lunar']),
            'subtitle_en': sig['subtitle'], 'subtitle_ta': strings.ta(sig['subtitle']),
            'body_en': sig['body'], 'body_ta': strings.ta(sig['body']),
            'divya_desam': {
                'name': dd.get('name', ''), 'name_ta': strings.ta(dd.get('name', '')),
                'near': dd.get('near', ''), 'near_ta': strings.ta(dd.get('near', '')),
                'perumal_en': dd.get('perumal', ''), 'perumal_ta': strings.ta(dd.get('perumal', '')),
                'thayar_en': dd.get('thayar', ''), 'thayar_ta': strings.ta(dd.get('thayar', '')),
                'mangalasasanam_en': dd.get('mangalasasanam', ''), 'mangalasasanam_ta': strings.ta(dd.get('mangalasasanam', '')),
                'body_en': dd.get('body', ''), 'body_ta': strings.ta(dd.get('body', '')),
            },
            'temples': temple_cards,
            'through': [{
                'title_en': t['title'], 'title_ta': strings.ta(t['title']), 'dates': t['dates'],
                'body_en': t['body'], 'body_ta': strings.ta(t['body']),
            } for t in sig['through']],
            'azhwars': [{'date': a['date'], 'name_en': a['name'], 'name_ta': strings.ta(a['name']), 'star_en': a['star'],
                         'star_ta': strings.ta(a['star'])} for a in sig['azhwars']],
        })

    temples = []
    dd_by_name = {}
    for mo in months:
        dd_by_name.setdefault(mo['divya_desam']['name'], mo['divya_desam'])
    media_path = os.path.join(ROOT, 'scripts', 'temples.media.json')
    media = {}
    if os.path.exists(media_path):
        with open(media_path, encoding='utf-8') as f:
            media = json.load(f)
    facts_path = os.path.join(ROOT, 'scripts', 'temple-facts.json')
    facts = {}
    if os.path.exists(facts_path):
        with open(facts_path, encoding='utf-8') as f:
            facts = json.load(f)
    latest_card = {}
    for mo in months:
        for key, card in mo['temples'].items():
            latest_card.setdefault(key, card)
    for s in seed:
        tid = s['temple_id']
        src = dd_by_name.get(s.get('pdf_name', ''), {})
        info = latest_card.get(tid, {}).get('info_en', '')
        perumal = src.get('perumal_en', '')
        thayar = src.get('thayar_en', s.get('thayar', ''))
        if info:
            pm = re.search(r'Perumal: (.+?) ·', info)
            ty = re.search(r'Thayar: (.+?) ·', info)
            perumal = pm[1] if pm else ''
            thayar = ty[1] if ty else ''
        md = {**media.get(tid, {}), **{k: v for k, v in facts.get(tid, {}).items() if v not in (None, '', [])}}
        gallery = md.get('gallery', [])
        deity = md.get('deity_image', {'url': '', 'credit': '', 'source_url': ''})
        if s.get('deity_from'):
            match = next(g for g in gallery if s['deity_from'] in g['title'])
            deity = match
            gallery = [g for g in gallery if g is not match]
        temples.append({
            'temple_id': tid, 'name_en': s['name_en'], 'name_ta': s['name_ta'],
            'moolavar': perumal, 'moolavar_ta': strings.ta(perumal), 'thayar': thayar, 'thayar_ta': strings.ta(thayar),
            'divya_desam': s['divya_desam'], 'divya_desam_no': md.get('divya_desam_no'),
            'mangalasasanam': src.get('mangalasasanam_en', ''), 'mangalasasanam_ta': strings.ta(src.get('mangalasasanam_en', '')),
            'about_en': src.get('body_en', ''), 'about_ta': strings.ta(src.get('body_en', '')),
            'location': {'town': s['town'], 'town_ta': s['town_ta'], 'district': s['district'], 'state': s['state'],
                         'lat': md.get('lat'), 'lng': md.get('lng')},
            'deity_image': deity,
            'gallery': gallery,
            'daily_pooja_timings': md.get('daily_pooja_timings', []),
            'official_website': md.get('official_website', s.get('official_website', '')),
            'timings_source': md.get('timings_source', ''),
            'wikipedia_url': md.get('wikipedia_url', ''),
        })

    index = {}
    for d in days:
        index[d['date']] = {
            'd': d['date'], 'm': d['month_id'], 'tm': d['tamil_month'], 'tmt': d['tamil_month_ta'], 'td': d['tamil_day'],
            'n': d['nakshatram'], 'nt': d['nakshatram_ta'], 't': d['tithi'], 'u': int(d['utsavam']), 'ek': int(d['ekadasi']),
            'pa': d['parana'], 'po': int(d['pournami']), 'am': int(d['amavasai']), 'tv': int(d['thiruvonam']),
            'tn': int(d['thirunakshatram']), 'mj': int(d['major']), 'tp': d['thiruppavai'], 'tags': d['tags'], 'e': [],
        }
    for e in events:
        index[e['date']]['e'].append([e['event_id'], e['temple_id'], e['event_type'], e['title_en'], e['title_ta'], int(e['major'])])

    os.makedirs(DATA, exist_ok=True)
    os.makedirs(I18N, exist_ok=True)

    def dump(name, obj, pretty=False):
        with open(os.path.join(DATA, name), 'w', encoding='utf-8') as f:
            json.dump(obj, f, ensure_ascii=False, indent=1 if pretty else None, separators=None if pretty else (',', ':'))
            f.write('\n')

    dump('events.json', events)
    dump('tamil-calendar.json', days)
    dump('day-index.json', list(index.values()))
    dump('months.json', months)
    dump('month-index.json', [{k: mo[k] for k in (
        'month_id', 'name_en', 'name_ta', 'start', 'end', 'days', 'varusham_en', 'varusham_ta', 'lunar', 'lunar_ta',
        'subtitle_en', 'subtitle_ta')} for mo in months])
    dump('temples.json', temples, pretty=True)

    missing = sorted(t for t in strings.seen if t not in strings.table)
    with open(os.path.join(I18N, 'missing.json'), 'w', encoding='utf-8') as f:
        json.dump(missing, f, ensure_ascii=False, indent=0)

    types = {}
    for e in events:
        types[e['event_type']] = types.get(e['event_type'], 0) + 1
    print('days', len(days), 'events', len(events), 'months', len(months), 'temples', len(temples))
    print('types', types)
    print('no temple D events', [(e['date'], e['title_en']) for e in events if e['temple_id'] is None and e['event_type'] not in ('Thirunakshatram', 'Ekadasi', 'Festival', 'Vaikunta Ekadasi')][:20])
    print('unique strings', len(strings.seen), 'missing ta', len(missing))
    for name in ('events.json', 'tamil-calendar.json', 'day-index.json', 'months.json', 'temples.json'):
        print(name, os.path.getsize(os.path.join(DATA, name)) // 1024, 'KB')
    print('vahanam', sorted({e['vahanam'] for e in events if e['vahanam']}))


if __name__ == '__main__':
    main()
