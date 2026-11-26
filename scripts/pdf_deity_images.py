"""Add the three deity images embedded in the supplied calendar PDF to the temple media data.

Usage: python -I scripts/pdf_deity_images.py <dir with img_13.jpeg, img_14.jpeg, img_15.jpeg>
"""
import base64
import io
import json
import os
import site
import sys

sys.path.append(site.getusersitepackages())
from PIL import Image  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CREDIT = 'Sri Vaishnava Calendar 2026–28 (supplied PDF); artist not stated'
FILES = {'srirangam': 'img_13.jpeg', 'kanchi': 'img_14.jpeg', 'tirumala': 'img_15.jpeg'}


def main():
    raw = sys.argv[1]
    path = os.path.join(ROOT, 'scripts', 'temples.media.json')
    with open(path, encoding='utf-8') as f:
        media = json.load(f)
    for tid, name in FILES.items():
        img = Image.open(os.path.join(raw, name)).convert('RGB')
        folder = os.path.join(ROOT, 'public', 'images', 'temples', tid)
        os.makedirs(folder, exist_ok=True)
        srcset = []
        for w in (400, img.width):
            ratio = min(1, w / img.width)
            small = img.resize((int(img.width * ratio), int(img.height * ratio)), Image.LANCZOS)
            small.save(os.path.join(folder, f'deity-{w}.webp'), 'WEBP', quality=82, method=6)
            srcset.append({'w': small.width, 'url': f'/images/temples/{tid}/deity-{w}.webp'})
        tiny = img.copy()
        tiny.thumbnail((20, 20))
        buf = io.BytesIO()
        tiny.save(buf, 'WEBP', quality=40)
        media.setdefault(tid, {})['deity_image'] = {
            'url': srcset[-1]['url'], 'srcset': srcset, 'width': img.width, 'height': img.height,
            'blur': 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(),
            'credit': CREDIT, 'source_url': '',
        }
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(media, f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
