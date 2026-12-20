"""플랫 그림(RGBA)을 돌 위에 칠한 오래된 페인트처럼: 잔 알갱이 구멍, 벗겨진 조각, 갉아진 가장자리, 얼룩.
사용: python weather.py <입력.webp> <출력.webp> [세기=1.0]"""
import sys, numpy as np, cv2
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
k = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
rng = np.random.default_rng(13)
im = np.array(Image.open(src).convert('RGBA')).astype(np.float32)
rgb, a = im[..., :3], im[..., 3] / 255
H, W = a.shape

def noise(scale, oct=4):
    n = np.zeros((H, W), np.float32)
    for i in range(oct):
        f = max(1, int(scale / 2 ** i))
        sm = rng.random((H // f + 2, W // f + 2)).astype(np.float32)
        n += cv2.resize(sm, (W, H), interpolation=cv2.INTER_CUBIC) / 2 ** i
    return (n - n.min()) / (n.max() - n.min() + 1e-6)

fine, mid, big = noise(3, 2), noise(18), noise(90, 3)
# 가장자리에서의 거리(0=가장자리) → 가장자리일수록 더 많이 벗겨짐
dist = cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5)
edge = np.clip(1 - dist / 28, 0, 1)

hole = (fine > 1 - .10 * k)                                  # 잔 알갱이 구멍
chip = (mid + .55 * edge * k + .25 * big) > (1.18 - .1 * k)   # 벗겨진 조각(가장자리 쪽 많이)
keep = ~(hole | chip)
keep = cv2.morphologyEx(keep.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)).astype(bool)
na = a * keep
# 남은 페인트도 얇은 곳은 반투명(돌이 비침)
na *= np.clip(.72 + .4 * big + .15 * mid, 0, 1)

# 색: 살짝 바래고 얼룩
g = rgb.mean(2, keepdims=True)
rgb = g + (rgb - g) * .86
rgb *= (.82 + .22 * mid)[..., None]
o = np.dstack([np.clip(rgb, 0, 255), np.clip(na * 255, 0, 255)]).astype(np.uint8)
Image.fromarray(o, 'RGBA').save(dst, quality=90)
lost = 1 - na[a > .5].mean()
assert 0.05 < lost < 0.6, lost   # 너무 멀쩡하거나 너무 지워지면 실패
print('ok lost %.0f%%' % (lost * 100))
