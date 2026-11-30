import json
import re
import sys
from datetime import datetime, timedelta, timezone

MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
IST = timezone(timedelta(hours=5, minutes=30))
STAMP = re.compile(r'(\d{1,2}) ([A-Z][a-z]{2}) (\d{1,2}):(\d{2}) (AM|PM)')


def stamp_ms(text, event_date):
    day, month, hour, minute, part = STAMP.search(text).groups()
    hour24 = int(hour) % 12 + (12 if part == 'PM' else 0)
    near = datetime.fromisoformat(event_date).replace(tzinfo=IST)
    options = [datetime(year, MONTHS.index(month) + 1, int(day), hour24, int(minute), tzinfo=IST) for year in (near.year - 1, near.year, near.year + 1)]
    best = min(options, key=lambda option: abs(option - near))
    return int(best.timestamp() * 1000)


def main():
    events_path = sys.argv[1] if len(sys.argv) > 1 else 'src/data/events.json'
    out_path = sys.argv[2] if len(sys.argv) > 2 else 'src/data/ekadasi-windows.json'
    events = json.load(open(events_path, encoding='utf-8'))
    windows = set()
    for event in events:
        for row in event.get('schedule') or []:
            if row.get('activity') == 'Ekadasi tithi':
                start, end = (stamp_ms(part, event['date']) for part in row['time'].split('→'))
                windows.add((start, end))
    with open(out_path, 'w', encoding='utf-8', newline='\n') as handle:
        json.dump(sorted(windows), handle, separators=(',', ':'))
        handle.write('\n')
    print(len(windows), 'Ekadasi windows written to', out_path)


main()
