"""Opt-in download of contest brand logos from documented URLs. Review rights before use.
Run from the project root with Internet access: python scripts/cache_contest_logos.py
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import URLError
import re

ROOT=Path(__file__).resolve().parent.parent
CONTENT=ROOT/'assets/js/content.js'
SOURCE=CONTENT.read_text(encoding='utf8')
DEST=ROOT/'assets/images/contests'
DEST.mkdir(parents=True,exist_ok=True)

for item in ['icpc','olp','vnoi','codeforces','atcoder','ioi']:
    pattern=rf"(id:'{item}',logoUrl:')([^']+)(')"
    match=re.search(pattern,SOURCE)
    if not match:
        print(f'SKIP {item}: logoUrl not found')
        continue
    uri=match.group(2)
    if not uri.startswith('https://'):
        print(f'SKIP {item}: already local / unsupported URL')
        continue
    try:
        request=Request(uri,headers={'User-Agent':'Mozilla/5.0 (MasteringDSA education site)'})
        with urlopen(request,timeout=15) as response:
            data=response.read(2_000_001)
            typ=response.headers.get('Content-Type','').lower()
            if len(data)>2_000_000:raise ValueError('Image exceeds 2 MB')
            if 'image/png' in typ or data.startswith(b'\x89PNG\r\n\x1a\n'):ext='png'
            elif 'image/webp' in typ or data[0:4]==b'RIFF' and data[8:12]==b'WEBP':ext='webp'
            elif 'image/jpeg' in typ or data.startswith(b'\xff\xd8'):ext='jpg'
            elif 'image/svg+xml' in typ and b'<svg' in data[:200]:ext='svg'
            else:raise ValueError('Response is not a supported image')
            filename=f'{item}.{ext}'
            (DEST/filename).write_bytes(data)
            SOURCE=SOURCE.replace(match.group(0),f"id:'{item}',logoUrl:'assets/images/contests/{filename}'",1)
            print(f'OK {item}: {filename} ({len(data)} B)')
    except (URLError,OSError,ValueError) as e:
        print(f'FAILED {item}: {e}')

CONTENT.write_text(SOURCE,encoding='utf8')
print('Review assets/images/contests/SOURCES.md for credits and logo permissions.')
