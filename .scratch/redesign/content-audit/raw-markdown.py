# Find Markdown syntax that leaked into rendered note text (outside code).
import re,sys,html,glob
for f in sorted(glob.glob('_site/posts/*/index.html')):
    s=open(f).read()
    m=re.search(r'<div class="[^"]*\bprose\b.*?</article>',s,re.S)
    if not m: continue
    t=re.sub(r'<(pre|code|script)\b.*?</\1>','',m.group(0),flags=re.S)
    txt=html.unescape(re.sub(r'<[^>]+>','',t))
    hits=re.findall(r'\[[^\]\n]{1,80}\]\([^)\s]+\)|\*\*[^*\n]+\*\*|(?<![\w/.-])_[^_\n]{2,40}_(?![\w])|\{[.#:][^}\n]*\}|`[^`\n]+`',txt)
    if hits: print(f.split('/')[2],len(hits),hits[:4])
