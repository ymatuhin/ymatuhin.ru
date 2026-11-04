import io
import json
from pathlib import Path
import re
import urllib.parse
import urllib.request

from fontTools.ttLib import TTFont
from fontTools import subset

ROOT = Path(__file__).resolve().parents[3]
DEST = ROOT / 'public/assets/fonts/preview'
FAMILIES = ['Golos Text', 'Onest', 'Inter', 'Manrope', 'Commissioner', 'Geologica', 'Open Sans', 'Roboto', 'Noto Sans', 'Source Sans 3']
report = []

def fetch(url):
    with urllib.request.urlopen(url, timeout=45) as response:
        return response.read()

for family in FAMILIES:
    slug = family.lower().replace(' ', '-')
    upstream = family.lower().replace(' ', '')
    base = f'https://raw.githubusercontent.com/google/fonts/main/ofl/{upstream}/'
    metadata = fetch(base + 'METADATA.pb').decode()
    normal = next(block for block in re.findall(r'fonts \{(.*?)\n\}', metadata, re.S) if 'style: "normal"' in block)
    filename = re.search(r'filename: "([^"]+)"', normal)[1]
    font = TTFont(io.BytesIO(fetch(base + urllib.parse.quote(filename))))
    axes = {axis.axisTag: [axis.minValue, axis.maxValue] for axis in font['fvar'].axes}
    assert axes['wght'][0] <= 400 and axes['wght'][1] >= 700
    alphabet = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя'
    assert all(ord(char) in font.getBestCmap() for char in alphabet)
    options = subset.Options()
    options.flavor = 'woff2'
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=subset.parse_unicodes('0000-052F,1E00-1EFF,2000-206F,20A0-20CF,2100-214F,2190-21FF,2212,FEFF,FFFD'))
    subsetter.subset(font)
    folder = DEST / slug
    folder.mkdir(parents=True, exist_ok=True)
    font.flavor = 'woff2'
    font.save(folder / 'normal.woff2')
    (folder / 'OFL.txt').write_bytes(fetch(base + 'OFL.txt'))
    low, high = axes['wght']
    (folder / 'font.css').write_text(f"/* {family}; license: ./OFL.txt */\n@font-face {{\n  font-family: 'Preview {family}';\n  font-style: normal;\n  font-weight: {low:g} {high:g};\n  font-display: swap;\n  src: url('./normal.woff2') format('woff2');\n}}\n")
    checked = TTFont(folder / 'normal.woff2')
    assert all(ord(char) in checked.getBestCmap() for char in alphabet)
    assert 'fvar' in checked
    row = {'family': family, 'slug': slug, 'axes': axes, 'russianAlphabet': True, 'bytes': (folder / 'normal.woff2').stat().st_size, 'source': f'https://github.com/google/fonts/tree/main/ofl/{upstream}'}
    report.append(row)
    print(f'{family}: wght {low:g}–{high:g}, Cyrillic OK, {row["bytes"]} bytes', flush=True)

(Path(__file__).parent / 'font-verification.json').write_text(json.dumps(report, indent=2) + '\n')
