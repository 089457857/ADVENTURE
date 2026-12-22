# 把 Gemini 畫的戰鬥背景（直式 9:16）縮成遊戲用的大小：寬 360 像素，保留像素風
# 用法：python3 tools/bg.py 原圖.png=0   （0 = 蘑菇森林，1 = 冰雪 … 6 = 虛空）
import sys
from PIL import Image
for p in sys.argv[1:]:
    src, r = p.split('=')
    im = Image.open(src).convert('RGB')
    w = 360; h = round(im.height * w / im.width)
    im.resize((w, h), Image.BOX).save(f'/home/claude/advgame/art/bg_{r}.jpg', quality=88)   # 背景用 JPEG，檔案小很多
    print('ok bg', r, w, h)
