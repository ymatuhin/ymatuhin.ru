# Stack crops vertically into one labelled sheet: sheet.py out.png width file...
import sys
from PIL import Image, ImageDraw
out, width, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = []
for f in files:
    im = Image.open(f).convert('RGB')
    if im.width > width:
        im = im.resize((width, int(im.height * width / im.width)))
    ims.append((f.split('/')[-1], im.crop((0, 0, im.width, min(im.height, 700)))))
H = sum(i.height + 24 for _, i in ims)
sheet = Image.new('RGB', (width, H), 'white')
y = 0
d = ImageDraw.Draw(sheet)
for name, im in ims:
    d.rectangle((0, y, width, y + 22), fill=(40, 40, 160))
    d.text((6, y + 5), name, fill='white')
    sheet.paste(im, (0, y + 24))
    y += im.height + 24
sheet.save(out)
