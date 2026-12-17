"""Compress GeoNames cities15000.zip and admin1CodesASCII.txt for offline search."""
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile

source = Path(sys.argv[1])
regions = {}
for row in (source / 'admin1CodesASCII.txt').read_text(encoding='utf8').splitlines():
    code, name, ascii_name, _ = row.split('\t')
    regions[code] = ascii_name

places = []
with ZipFile(source / 'cities15000.zip') as archive:
    for row in archive.read('cities15000.txt').decode().splitlines():
        _, name, ascii_name, aliases, lat, lon, _, _, country, _, admin, *fields = row.split('\t')
        population, zone = int(fields[3]), fields[6]
        if not zone:
            continue
        region = regions.get(country + '.' + admin, '')
        chinese = next((a for a in aliases.split(',') if re.fullmatch('[\u4e00-\u9fff]{2,12}', a)), '')
        if name == 'New York City':
            chinese = '纽约'
        places.append((population, [ascii_name, region, country, round(float(lat), 4),
                                    round(float(lon), 4), zone, chinese, name if name != ascii_name else '']))

places.sort(reverse=True)
print(len(places), places[:2])
Path('public/cities.json').write_text(json.dumps([item for _, item in places],
                                                ensure_ascii=False, separators=(',', ':')), encoding='utf8')
