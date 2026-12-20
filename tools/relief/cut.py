"""괴인 장면 사진 → 배경 제거 PNG. 사용: python cut.py <모델> <출력폴더> <입력...>"""
import sys, os
sys.stdout.reconfigure(encoding="utf-8")
import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)  # 낮은 우선순위: 다른 프로그램(게임) 방해 X
from rembg import remove, new_session
from PIL import Image
import numpy as np, cv2
m, out = sys.argv[1], sys.argv[2]
s = new_session(m)
for p in sys.argv[3:]:
    im = remove(Image.open(p).convert('RGB'), session=s, post_process_mask=True)
    # 떨어진 부스러기(전체 실루엣의 2% 미만 조각) 제거
    al = np.array(im.getchannel('A')); n, cc, st, _ = cv2.connectedComponentsWithStats((al > 128).astype(np.uint8), 8)
    tot = st[1:, cv2.CC_STAT_AREA].sum() if n > 1 else 0
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < tot * .02: al[cc == i] = 0
    im.putalpha(Image.fromarray(al))
    a = im.getchannel('A'); cov = sum(1 for v in a.getdata() if v > 128) / (a.width * a.height)
    bb = a.point(lambda v: 255 if v > 128 else 0).getbbox()
    im.crop(bb).save(os.path.join(out, os.path.splitext(os.path.basename(p))[0] + '.png'))
    print(os.path.basename(p), 'cov %.2f' % cov, im.size, bb)
