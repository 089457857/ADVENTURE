# Gemini 有時一張圖畫 4 隻（4 排）：切成每排一張、放大 2 倍，再交給 sprite.py
# 用法：python3 tools/grid.py 原圖.png 名字1 名字2 名字3 名字4
import sys, numpy as np
from PIL import Image
src, names = sys.argv[1], sys.argv[2:]
im = Image.open(src).convert('RGB'); a = np.array(im).astype(int)
d = np.sqrt((a[..., 0] - 255) ** 2 + a[..., 1] ** 2 + (a[..., 2] - 255) ** 2); rows = (d > 120).sum(1)
bands = []; prev = None
for y in range(a.shape[0]):
    if rows[y] >= 3:
        if prev is None: prev = y
    elif prev is not None: bands.append((prev, y)); prev = None
if prev is not None: bands.append((prev, a.shape[0]))
bands = [b for b in bands if b[1] - b[0] > 20]
if len(bands) != len(names):   # 排跟排黏在一起：平均切
    h = a.shape[0] / len(names); bands = [(int(i * h), int((i + 1) * h)) for i in range(len(names))]; print('  注意：平均切', src)
for (y0, y1), n in zip(bands, names):
    c = im.crop((0, max(0, y0 - 6), im.width, min(im.height, y1 + 6))); c = c.resize((c.width * 2, c.height * 2), Image.NEAREST)
    bg = Image.new('RGB', (c.width, c.height + 200), (255, 0, 255)); bg.paste(c, (0, 100)); bg.save(f'/home/claude/advgame/art_src/mon/{n}.png')
