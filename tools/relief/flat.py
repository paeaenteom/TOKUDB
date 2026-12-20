"""캐릭터 사진(RGBA) → 플랫 벽화 그림: 외곽선·그림자 없는 납작한 색 면 몇 개.
사용: python flat.py <입력.webp> <출력.webp> [색 수=6] [경계 블러=3.2] [조각 비율=.0015]
슈트 색·모양은 원본에서 뽑으므로 디자인은 그대로, 디테일만 단순해진다."""
import sys, numpy as np, cv2
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
K = int(sys.argv[3]) if len(sys.argv) > 3 else 6
SIG = float(sys.argv[4]) if len(sys.argv) > 4 else 3.2      # 경계 매끈함(사진은 크게)
FRAG = float(sys.argv[5]) if len(sys.argv) > 5 else .0015   # 흡수할 조각 크기 비율

im = np.array(Image.open(src).convert('RGBA'))
ys, xs = np.where(im[..., 3] > 20)
im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]          # 투명 여백 잘라냄
W = 900; s = W / im.shape[1]
im = cv2.resize(im, (W, round(im.shape[0] * s)), interpolation=cv2.INTER_AREA)
rgb = np.ascontiguousarray(im[..., :3]); a = im[..., 3].astype(np.float32) / 255

# 1) 색을 면으로 뭉침
flat = cv2.pyrMeanShiftFiltering(rgb, 14, 34, maxLevel=2)
lab = cv2.cvtColor(flat, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
fg = (a.reshape(-1) > .5)
crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, .5)
_, lab_lbl, cen = cv2.kmeans(lab[fg], K, None, crit, 6, cv2.KMEANS_PP_CENTERS)
# 모든 픽셀을 가장 가까운 중심에
d = ((lab[:, None, :] - cen[None]) ** 2).sum(2)
lbl = d.argmin(1).reshape(a.shape)

# 2) 잡티 제거 + 경계를 매끈한 곡선으로(라벨별 블러 후 최댓값)
lbl = cv2.medianBlur(lbl.astype(np.uint8), 7)
oh = np.stack([cv2.GaussianBlur((lbl == k).astype(np.float32), (0, 0), SIG) for k in range(K)], 0)
lbl = oh.argmax(0)
alpha = (cv2.GaussianBlur(a, (0, 0), 2.6) > .5).astype(np.float32)
# 3) 작은 조각(면적 0.15% 미만)은 주변 색으로 흡수
area_min = alpha.sum() * FRAG
for k in range(K):
    n, cc, st, _ = cv2.connectedComponentsWithStats((lbl == k).astype(np.uint8), 8)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < area_min:
            m = cc == i
            ring = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~m
            if ring.any():
                lbl[m] = np.bincount(lbl[ring], minlength=K).argmax()

# 4) 팔레트를 벽화 물감 톤으로(채도 조금 낮추고 너무 어두운 건 들어올림)
pal = cv2.cvtColor(cen.reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_LAB2RGB).reshape(-1, 3).astype(np.float32)
hsv = cv2.cvtColor(pal.reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_RGB2HSV).reshape(-1, 3).astype(np.float32)
hsv[:, 1] *= .82
hsv[:, 2] = 40 + hsv[:, 2] * .82
pal = cv2.cvtColor(hsv.reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_HSV2RGB).reshape(-1, 3)

out = pal[lbl]
o = np.dstack([out, (alpha * 255).astype(np.uint8)])
Image.fromarray(o.astype(np.uint8), 'RGBA').save(dst, quality=92)
# 자체 점검: 결과에 실제로 쓰인 색 수가 K 이하인지
used = len(np.unique(lbl[alpha > 0]))
assert used <= K, used
print('ok', o.shape, 'colors', used, [('#%02x%02x%02x' % tuple(c)) for c in pal])
