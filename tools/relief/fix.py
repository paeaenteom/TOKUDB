"""잘못 잡힌 컷아웃을 손으로 고침: BiRefNet 알파 × 내가 그린 다각형(원본 픽셀 좌표).
사용: python fix.py <원본 이미지> <출력.png> <괴인 jp>   → 다각형은 같은 폴더 fixes.json 의 "<jp>" 값
(cut.py 결과는 여백이 잘려 좌표가 달라지므로 원본에서 다시 뽑는다)"""
import sys, os, json, numpy as np, cv2
import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)  # 낮은 우선순위(cut.py 와 같음)
from PIL import Image, ImageDraw
from rembg import remove, new_session
sys.stdout.reconfigure(encoding='utf-8')
srcp, dst, jp = sys.argv[1:4]
pts = [tuple(p) for p in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixes.json'), encoding='utf-8'))[jp]]
src = Image.open(srcp).convert('RGB')
im = remove(src, session=new_session('birefnet-general'), post_process_mask=True)
poly = Image.new('L', src.size, 0); ImageDraw.Draw(poly).polygon(pts, fill=255)
poly = cv2.GaussianBlur(np.array(poly, np.float32), (0, 0), 1.2) / 255   # 손 선 가장자리 살짝 부드럽게
al = (np.array(im.getchannel('A'), np.float32) * poly).astype(np.uint8)
k, cc, st, _ = cv2.connectedComponentsWithStats((al > 128).astype(np.uint8), 8)
tot = st[1:, cv2.CC_STAT_AREA].sum()
for i in range(1, k):
    if st[i, cv2.CC_STAT_AREA] < tot * .02: al[cc == i] = 0
im.putalpha(Image.fromarray(al))
bb = Image.fromarray(al).point(lambda v: 255 if v > 128 else 0).getbbox()
im.crop(bb).save(dst); print(jp, 'kept %.2f' % ((al > 128).mean()), bb)
