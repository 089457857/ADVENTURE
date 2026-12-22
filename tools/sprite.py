# 把 Gemini 畫的洋紅底三格圖，轉成遊戲用的 64x56 x3 素材
import sys, numpy as np
from PIL import Image
import os
CW = int(os.environ.get("CW", 80))
H = int(os.environ.get("H", 56))          # 格子高度（4 轉主角用比較大的格子）         # 每一格的寬度（加寬，長武器才不會被切掉）
S = 52 / 385  # 全部角色用同一個縮放比例（以巴頓為準），大小才會一致
def proc(src, dst):
    a = np.array(Image.open(src).convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((r - 255) ** 2 + g ** 2 + (b - 255) ** 2)
    a[d < 120, 3] = 0
    # 去掉邊緣的粉紅殘邊（發光特效混到洋紅底）：只處理貼著透明的邊緣像素，角色內部的紫色不受影響
    for _ in range(3):
        al0 = a[..., 3] > 0
        edge = al0 & ~(np.roll(al0, 1, 0) & np.roll(al0, -1, 0) & np.roll(al0, 1, 1) & np.roll(al0, -1, 1))
        pinkish = (d < 200) & (r > g + 60) & (b > g + 40)
        a[edge & pinkish, 3] = 0
    al = a[..., 3] > 0
    cols = np.where(al.sum(0) > 2)[0]
    groups = []; st = pv = cols[0]
    for c in cols[1:]:
        if c - pv > 25: groups.append([st, pv]); st = c
        pv = c
    groups.append([st, pv])
    # 太窄的（光點、碎片）併到最近的一格
    big = [g for g in groups if g[1] - g[0] > 60]
    for g in groups:
        if g in big: continue
        k = min(range(len(big)), key=lambda i: min(abs(g[0] - big[i][1]), abs(g[1] - big[i][0])))
        big[k] = [min(big[k][0], g[0]), max(big[k][1], g[1])]
    if len(big) != 3:
        # 黏在一起時：在 1/3、2/3 附近找最空的直欄切開
        cov = al.sum(0); W = al.shape[1]; cuts = []
        for t in (W // 3, 2 * W // 3):
            lo, hi = t - 140, t + 140; cuts.append(lo + int(np.argmin(cov[lo:hi])))
        x0, x1 = cols[0], cols[-1]; big = [[x0, cuts[0]], [cuts[0] + 1, cuts[1]], [cuts[1] + 1, x1]]
        print('  注意：黏在一起，改用切線', cuts, src)
    img = Image.fromarray(a.astype('uint8'), 'RGBA')
    sheet = Image.new('RGBA', (CW * 3, H), (0, 0, 0, 0))
    crops = []
    for i, (x0, x1) in enumerate(big[:3]):
        sub = al[:, x0:x1 + 1]; rows = np.where(sub.sum(1) > 1)[0]; y0, y1 = rows[0], rows[-1] + 1
        crops.append(img.crop((x0, y0, x1 + 1, y1)))
    # 寬度超過一格（翅膀、大劍）時，三個動作用同一個比例縮小，角色大小才不會忽大忽小
    fw = min([S] + [CW / c.width for c in crops])
    for i, c in enumerate(crops):
        f = fw if fw < S else S
        w, h = max(1, round(c.width * f)), max(1, round(c.height * f))
        if h > H: k = H / h; w, h = max(1, round(w * k)), H
        c = c.resize((w, h), Image.BOX); arr = np.array(c); arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0); c = Image.fromarray(arr)
        m = arr[..., 3] > 0; low = m[int(h * 0.75):]; xs = np.where(low.any(0))[0]; cx = (xs[0] + xs[-1]) // 2 if len(xs) else w // 2
        px = min(max(i * CW + CW // 2 - cx, i * CW), i * CW + CW - w)   # 不要超出自己那一格
        sheet.paste(c, (px, H - h), c)
    if os.environ.get('DEPINK'):
        # 發光特效跟洋紅底色混在一起會變粉紅：把明顯偏洋紅的像素拿掉（只在需要時開啟）
        a = np.array(sheet).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
        a[(r > g + 35) & (b > g + 18) & (np.abs(r - b) < 55) & (r > 150) & (a[..., 3] > 0), 3] = 0   # 只刪接近洋紅的（紫色 r 比 b 小很多，保留）; sheet = Image.fromarray(a.astype('uint8'))
    sheet.save(dst)
for p in sys.argv[1:]:
    src, name = p.split('=')
    proc(src, (os.environ.get('OUT') or '/home/claude/advgame/art') + f'/{name}.png'); print('ok', name)
