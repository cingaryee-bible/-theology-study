"""Run python3 tools/check_song_links.py daily.json before publishing.
Only request YouTube oEmbed metadata. Compare printed credits with the draft.
"""
import hashlib
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlencode
from urllib.request import urlopen


def validate(draft):
    seen = set()
    items = []
    errors = []
    for key in ('opening', 'closing'):
        song = draft.get(key)
        link = song.get('url') if isinstance(song, dict) else None
        match = re.fullmatch(r'https://www\.youtube\.com/watch\?v=([\w-]{11})',
                             link if isinstance(link, str) else '', flags=re.ASCII)
        if not match:
            errors.append(f'{key}.url: missing or invalid YouTube watch URL')
            continue
        video_id = match[1]
        if video_id in seen:
            errors.append(f'{key}.url: duplicate video ID')
        seen.add(video_id)
        items.append((key, song, video_id))
    if errors:
        raise ValueError('\n'.join(errors))
    return items


def check(key, song, video_id):
    query = urlencode({'url': song['url'], 'format': 'json'})
    with urlopen('https://www.youtube.com/oembed?' + query, timeout=15) as response:
        info = json.load(response)
    if (info.get('type') != 'video' or not info.get('author_name') or
            not info.get('title') or not re.search(
                r'src="https://www\.youtube\.com/embed/' + re.escape(video_id) + r'[?"]',
                info.get('html', ''))):
        raise ValueError('missing or mismatched embed metadata')
    print(key, video_id, song['title'], '=>', info['title'], '/', info['author_name'])


if __name__ == '__main__':
    raw = Path(sys.argv[1] if len(sys.argv) > 1 else 'daily.json').read_bytes()
    try:
        entries = validate(json.loads(raw))
    except ValueError as exc:
        sys.exit(str(exc))
    for key, song, video_id in entries:
        try:
            check(key, song, video_id)
        except (ValueError, OSError, KeyError) as exc:
            sys.exit(f'{key} ({video_id}): {exc}')
    print('Verified metadata. Draft SHA256:', hashlib.sha256(raw).hexdigest())
