# Собирает redesign.html из original.html: правки разметки + слой redesign.css
import re
h = open('original.html').read()
ARR = r'&#8288;<svg[^>]*class="external-arrow"[^>]*>.*?</svg>'
def sub(pat, repl, s):
    out, n = re.subn(pat, repl, s, count=1, flags=re.S)
    assert n, pat
    return out

# Контакты: без стрелок внешних ссылок рядом с иконками
m = re.search(r'<div class="author-links">.*?</div>', h, re.S)
h = h[:m.start()] + re.sub(ARR, '', m.group(0), flags=re.S) + h[m.end():]

# «Устарело»: вместо метки в строке метаданных — пояснение под ней
mark = re.search(r'<span class="outdated-mark">(<svg.*?</svg>)Устарело</span> ', h, re.S)
year = re.search(r'<time datetime="(\d{4})', h).group(1)
h = h.replace(mark.group(0), '', 1)
notice = f'<p class="outdated-notice">{mark.group(1)}<span>Заметка написана в&nbsp;{year} году. Часть сведений могла устареть.</span></p>'
h = sub(r'(<div class="metadata">.*?</div></div>)(</header>)', lambda m: m.group(1) + notice + m.group(2), h)

# Ссылки из заметки: первые 5 видны, остальные под «Ещё N»
m = re.search(r'(<ul class="resource-links">)(.*?)(</ul>)', h, re.S)
items = re.findall(r'<li>.*?</li>', m.group(2), re.S)
if len(items) > 5:
    rest = len(items) - 5
    word = 'ссылка' if rest % 10 == 1 and rest % 100 != 11 else 'ссылки' if rest % 10 in (2, 3, 4) and rest % 100 not in (12, 13, 14) else 'ссылок'
    new = m.group(1) + ''.join(items[:5]) + m.group(3) + f'<details class="resource-more"><summary>Ещё {rest} {word}</summary><ul class="resource-links">' + ''.join(items[5:]) + '</ul></details>'
    h = h[:m.start()] + new + h[m.end():]

# Соседние заметки: подпись направления над названием
h = sub(r'<span class="post-navigation-arrow" aria-hidden="true">←</span> ', '<span class="post-navigation-label"><span aria-hidden="true">←</span> Предыдущая</span>', h)
h = sub(r'<span class="post-navigation-arrow" aria-hidden="true">→</span> ', '<span class="post-navigation-label">Следующая <span aria-hidden="true">→</span></span>', h)

# Слой доработок — последним в <head>, чтобы перекрывать принятые стили
h = sub(r'</head>', lambda _: '<style id="redesign">' + open('redesign.css').read() + '</style></head>', h)
open('redesign.html', 'w').write(h)
print('redesign.html готов; ссылок из заметки:', len(items))
