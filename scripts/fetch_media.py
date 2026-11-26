"""Fetch freely licensed temple photos and coordinates from Wikimedia.

Usage: python -I scripts/fetch_media.py [--only id,id]
Reads scripts/temples.seed.json, writes public/images/temples/<id>/ and scripts/temples.media.json.
Only files hosted on Commons with a free licence are kept; each records its author, licence and source page.
"""
import base64
import io
import json
import os
import re
import site
import sys
import time
import urllib.parse
import urllib.request

sys.path.append(site.getusersitepackages())
from PIL import Image  # noqa: E402

sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = 'VaikunthaCalendarDataBuild/1.0 (static site image credits)'
FREE = re.compile(r'^(cc0|public domain|pd|cc[- ]by(-sa)?[- ]?[0-9.]*|cc by(-sa)? [0-9.]+( [a-z]+)?)', re.I)
SKIP = re.compile(r'\.(svg|gif|tif|tiff|webm|ogv|pdf)$|flag|map|locator|logo|icon|symbol|commons-|wiki|edit-|question|india_|tamil_nadu|emblem|portal', re.I)
SIZES = (400, 800, 1200)
MAX_IMAGES = 4
FOREIGN = re.compile(
    r'Gollalamamidada|Kanakadurga|Meenakshi|Vishnu\.jpg|Kumbakonam all|Tamil saint|Annamacharya|Malayappa in hamsa|'
    r'Kodanda Rama|Hayagre|Khajuraho|Mayuranathaswamy|Brihadishwara|Mamallapuram1a', re.I)
SKIP_BY_TEMPLE = {
    'azhagar-kovil': r'Kallazhagar \((12|17|20)\)',
    'thirukkurungudi': r'Thirukkurungudi5',
    'ahobilam': r'Tirumala',
}
ONLY_BY_TEMPLE = {
    'thirukkovalur': r'Ulagalantha',
}


def get(url, binary=False, retries=4):
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=45) as r:
                data = r.read()
            return data if binary else json.loads(data)
        except Exception as e:
            if attempt == retries - 1:
                raise
            print('  retry', type(e).__name__, str(e)[:80])
            time.sleep(4 * (attempt + 1))


def api(host, **params):
    params.update(format='json', formatversion='2')
    return get(f'https://{host}/w/api.php?' + urllib.parse.urlencode(params))


def find_page(titles):
    for title in [titles] if isinstance(titles, str) else titles:
        res = api('en.wikipedia.org', action='query', titles=title, redirects='1',
                  prop='coordinates|pageimages|images|info', inprop='url', imlimit='60', piprop='name')
        page = res['query']['pages'][0]
        if not page.get('missing'):
            return page
    return None


def strip_html(text):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', text or '')).strip()


def commons_info(titles):
    out = []
    for i in range(0, len(titles), 20):
        chunk = titles[i:i + 20]
        res = api('commons.wikimedia.org', action='query', titles='|'.join(chunk), prop='imageinfo',
                  iiprop='url|extmetadata|size|mime', iiurlwidth='1280')
        for p in res['query']['pages']:
            if p.get('missing') or not p.get('imageinfo'):
                continue
            ii = p['imageinfo'][0]
            meta = ii.get('extmetadata', {})
            lic = strip_html(meta.get('LicenseShortName', {}).get('value', ''))
            artist = strip_html(meta.get('Artist', {}).get('value', ''))
            desc = strip_html(meta.get('ImageDescription', {}).get('value', ''))
            out.append({'title': p['title'], 'lic': lic, 'artist': artist, 'desc': desc[:160], 'w': ii.get('width', 0),
                        'h': ii.get('height', 0), 'mime': ii.get('mime', ''), 'thumb': ii.get('thumburl') or ii.get('url'),
                        'page': ii.get('descriptionurl', '')})
    return out


def save_variants(raw, folder, stem):
    img = Image.open(io.BytesIO(raw)).convert('RGB')
    os.makedirs(folder, exist_ok=True)
    srcset = []
    for w in SIZES:
        if img.width < w and w != SIZES[0]:
            continue
        ratio = min(1, w / img.width)
        small = img.resize((int(img.width * ratio), int(img.height * ratio)), Image.LANCZOS)
        path = os.path.join(folder, f'{stem}-{w}.webp')
        small.save(path, 'WEBP', quality=78, method=6)
        srcset.append((w, small.width))
    tiny = img.copy()
    tiny.thumbnail((20, 20))
    buf = io.BytesIO()
    tiny.save(buf, 'WEBP', quality=40)
    blur = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
    return srcset, blur, img.width, img.height


def main():
    with open(os.path.join(ROOT, 'scripts', 'temples.seed.json'), encoding='utf-8') as f:
        seed = json.load(f)
    only = None
    if '--only' in sys.argv:
        only = set(sys.argv[sys.argv.index('--only') + 1].split(','))
    media_path = os.path.join(ROOT, 'scripts', 'temples.media.json')
    media = {}
    if os.path.exists(media_path):
        with open(media_path, encoding='utf-8') as f:
            media = json.load(f)
    for s in seed:
        tid = s['temple_id']
        if only and tid not in only:
            continue
        print('==', tid, s['wiki'])
        try:
            page = find_page(s['wiki'])
        except Exception as e:
            print('  page error', e)
            continue
        if not page or page.get('missing'):
            print('  no page')
            continue
        entry = {k: v for k, v in media.get(tid, {}).items() if k == 'deity_image'}
        print('  page:', page.get('title'))
        entry['wikipedia_url'] = page.get('fullurl', '')
        coords = page.get('coordinates') or []
        if coords:
            entry['lat'], entry['lng'] = round(coords[0]['lat'], 4), round(coords[0]['lon'], 4)
        own = SKIP_BY_TEMPLE.get(tid)
        keep = ONLY_BY_TEMPLE.get(tid)
        names = [im['title'] for im in page.get('images', [])
                 if not SKIP.search(im['title']) and not FOREIGN.search(im['title'])
                 and not (own and re.search(own, im['title'])) and not (keep and not re.search(keep, im['title']))]
        lead = page.get('pageimage')
        if lead and keep and not re.search(keep, lead):
            lead = None
        if lead and own and re.search(own, lead):
            lead = None
        if lead:
            lead = 'File:' + lead
            names = ([lead] if not FOREIGN.search(lead) else []) + [n for n in names if n.replace(' ', '_') != lead]
        infos = commons_info(names)
        order = {n.replace(' ', '_'): i for i, n in enumerate(names)}
        infos.sort(key=lambda x: order.get(x['title'].replace(' ', '_'), 99))
        good = [i for i in infos if FREE.match(i['lic']) and i['w'] >= 700 and 'image' in i['mime']]
        print('  files', len(names), 'commons', len(infos), 'free', len(good))
        gallery = []
        folder = os.path.join(ROOT, 'public', 'images', 'temples', tid)
        for stale in os.listdir(folder) if os.path.isdir(folder) else []:
            if stale.startswith('g'):
                os.remove(os.path.join(folder, stale))
        for n, info in enumerate(good[:MAX_IMAGES]):
            try:
                raw = get(info['thumb'], binary=True)
                sizes, blur, w, h = save_variants(raw, folder, f'g{n + 1}')
            except Exception as e:
                print('  skip', info['title'], str(e)[:90])
                continue
            time.sleep(1.2)
            artist = info['artist'][:80] or 'Wikimedia Commons contributor'
            gallery.append({
                'url': f'/images/temples/{tid}/g{n + 1}-{sizes[-1][0]}.webp',
                'srcset': [{'w': sw, 'url': f'/images/temples/{tid}/g{n + 1}-{tw}.webp'} for tw, sw in sizes],
                'width': w, 'height': h, 'blur': blur,
                'credit': f"{artist} · {info['lic']} · Wikimedia Commons",
                'source_url': info['page'], 'title': info['title'],
            })
            print('  +', info['title'], '|', info['lic'], '|', artist[:40])
        entry['gallery'] = gallery
        media[tid] = entry
        with open(media_path, 'w', encoding='utf-8') as f:
            json.dump(media, f, ensure_ascii=False, indent=1)
        time.sleep(1)
    print('done', {k: len(v.get('gallery', [])) for k, v in media.items()})


if __name__ == '__main__':
    main()
