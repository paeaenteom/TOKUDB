"""플랫 그림 → 석판 부조: 윤곽은 돌에 또렷하게 새기고(음각 선), 안쪽 색은 바래고 벗겨져 보일 듯 말 듯.
사용: python relief.py <플랫.webp> <출력.webp> [채색 남김=0.6] [벗겨짐 세기=1.6] [photo] [--sat 배수=1.0]
--sat: 밝은 색(원본 V>180)만 채도를 곱함. 바래면 흰색처럼 보이는 분홍 같은 색 보정용."""
import sys, subprocess, os, numpy as np, cv2
from PIL import Image

SAT = 1.0
if '--sat' in sys.argv:   # 자리 인수보다 먼저 빼냄
    i = sys.argv.index('--sat'); SAT = float(sys.argv[i + 1]); del sys.argv[i:i + 2]
src, dst = sys.argv[1], sys.argv[2]
fill_a = float(sys.argv[3]) if len(sys.argv) > 3 else .6
wk = sys.argv[4] if len(sys.argv) > 4 else '1.6'
PHOTO = len(sys.argv) > 5 and sys.argv[5] == 'photo'   # 사진(괴인 컷아웃): 색 경계 대신 실루엣+강한 모서리로 선
here = os.path.dirname(os.path.abspath(__file__))

im = np.array(Image.open(src).convert('RGBA'))
rgb, a = im[..., :3].astype(np.int32), im[..., 3]
H, W = a.shape

# 1) 선: 색 면 경계 + 바깥 실루엣
key = rgb[..., 0] * 65536 + rgb[..., 1] * 256 + rgb[..., 2]
key[a < 128] = -1
b = np.zeros((H, W), bool)
b[:, 1:] |= key[:, 1:] != key[:, :-1]
b[1:, :] |= key[1:, :] != key[:-1, :]
if PHOTO:
    m = (a > 128).astype(np.uint8)
    g = cv2.GaussianBlur(cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2GRAY), (0, 0), 1.6)
    inner = cv2.erode(m, np.ones((5, 5), np.uint8)) > 0
    lo = 50
    while True:   # 무늬가 복잡한 슈트는 문턱을 올려 큰 모서리만 남김(안쪽 모서리 ≤ 3.5%)
        e = (cv2.Canny(g, lo, lo * 2.4) > 0) & inner
        if e[m > 0].mean() <= .035 or lo > 400: break
        lo *= 1.35
    b = (cv2.morphologyEx(m, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0) | e
line = cv2.dilate(b.astype(np.uint8), np.ones((2, 2), np.uint8))
# 짧은 부스러기 선 제거(면적 60px 미만)
n, cc, st, _ = cv2.connectedComponentsWithStats(line, 8)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] < 60: line[cc == i] = 0
line = cv2.GaussianBlur(line.astype(np.float32), (0, 0), .9)
line = np.clip(line * 1.6, 0, 1)

# 2) 채색: 많이 바래고 벗겨지게(weather.py 재사용), 전체 투명도 낮춤
tmp = dst + '.fill.webp'
subprocess.run([sys.executable, os.path.join(here, 'weather.py'), src, tmp, wk], check=True, capture_output=True)
f = np.array(Image.open(tmp).convert('RGBA')).astype(np.float32); os.remove(tmp)
f[..., 3] *= fill_a
if SAT != 1:   # 어느 면을 올릴지는 바래기 전 원본 색으로 정함(얼룩 때문에 면 안에서 갈리지 않게)
    hv = (cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2HSV)[..., 2] > 180) & (a > 128)
    hsv = cv2.cvtColor(f[..., :3] / 255, cv2.COLOR_RGB2HSV)
    hsv[..., 1] = np.clip(hsv[..., 1] * SAT, 0, 1)
    f[..., :3][hv] = (cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB) * 255)[hv]
    print('sat x%.2f on %d px' % (SAT, hv.sum()))

# 3) 음각 선: 위·왼쪽 가장자리는 그림자, 아래·오른쪽은 빛, 홈 바닥은 돌 회색
def shift(m, dy, dx): return np.roll(np.roll(m, dy, 0), dx, 1)
shade = np.clip(shift(line, -1, -1) - line, 0, 1)        # 홈 위쪽 벽
light = np.clip(shift(line, 1, 1) - line, 0, 1)          # 홈 아래쪽 벽
out = f.copy()
def over(rgb_c, al):
    global out
    al = al[..., None]
    oa = out[..., 3:4] / 255
    na = al + oa * (1 - al)
    out[..., :3] = np.where(na > 0, (np.array(rgb_c) * al + out[..., :3] * oa * (1 - al)) / np.maximum(na, 1e-6), out[..., :3])
    out[..., 3:4] = na * 255
over((118, 123, 132), line * .92)    # 홈 바닥
over((0, 0, 0), shade * .85)
over((255, 255, 255), light * .28)
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').save(dst, quality=92)
cov = line[a > 128].mean()
assert .02 < cov < .25, cov            # 선이 너무 적거나 많으면 실패
print('ok line coverage %.1f%%' % (cov * 100))
