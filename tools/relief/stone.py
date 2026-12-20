"""v24 카드 석판의 돌 질감(SVG 필터 #rough 요철 · #grain 반점)을 512×512 이음매 없는 타일 webp 두 장으로 굽는다.
사용: python -I tools/relief/stone.py <출력 stone.webp> [비교.png]
  stone.webp = 요철(카드 면 바탕, 카드와 같이 줄어듦) · 같은 폴더의 grain.webp = 반점(흰색+알파, 화면 픽셀 1:1 로 덮는 층)
  헤드리스 Edge 로 v24(card-slate-v24.html)와 같은 값의 필터를 그려서 찍는다. Edge 위치가 다르면 환경변수 EDGE.
  비교.png = 왼쪽 v24 필터 그대로 / 오른쪽 타일 두 장을 깐 카드 면 / 아래 타일 2×2 반복(이음매 확인)
쓰는 법(CSS, 카드 면 230px 기준 그대로. src/work/work.css 의 .c3 .face / .face::after / .paint / .ed::after):
  면:   background: url(/img/stone.webp) 0 0/512px, radial-gradient(120% 80% at 30% 15%,#2a2c30,#141518 60%,#0c0d0f);
  반점: background: url(/img/grain.webp) 0 0/512px; opacity: .16(면) | .35(그림 위) | .22(옆면)"""
import sys, os, subprocess, tempfile, numpy as np
from PIL import Image

out = os.path.abspath(sys.argv[1]); cmp_png = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else None
EDGE = os.environ.get('EDGE', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')
N = 512
BASE = .10   # 카드 면 바탕 밝기(그라디언트 #2a2c30~#0c0d0f 의 가운데쯤)
ROUGH = '''<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="5" seed="8" %s result="n"/>%s
 <feDiffuseLighting in="n" surfaceScale="2.2" lighting-color="#fff"><feDistantLight azimuth="235" elevation="38"/></feDiffuseLighting>'''
GRAIN = '''<feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="5" %s result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.05"/>'''
FILTER = '<filter id="%s" x="0" y="0" width="100%%" height="100%%">%s</filter>'
FACE = 'radial-gradient(120% 80% at 30% 15%,#2a2c30,#141518 60%,#0c0d0f)'

def shot(tmp, name, html, w, h):
    page = os.path.join(tmp, name + '.html'); png = os.path.join(tmp, name + '.png')
    open(page, 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#000}div{position:absolute}</style>' + html)
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=%d,%d' % (w, h),
                    '--user-data-dir=' + os.path.join(tmp, 'prof'), '--screenshot=' + png, 'file:///' + page.replace('\\', '/')], check=True, capture_output=True)
    im = Image.open(png).convert('RGB'); assert im.size == (w, h), im.size
    return np.asarray(im).astype(np.float32) / 255

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    # 1) 층을 따로 찍음. 요철은 512 주기 노이즈를 3×3 으로 깔고 가운데를 잘라 조명(이웃 픽셀을 봄)의 가장자리 이음매를 피함
    stitch = 'stitchTiles="stitch" x="0" y="0" width="%d" height="%d"' % (N, N)
    a = shot(tmp, 'layers', '<svg width="0" height="0" style="position:absolute"><defs>'
             + FILTER % ('rough', ROUGH % (stitch, '<feTile x="0" y="0" width="%d" height="%d" result="n"/>' % (3 * N, 3 * N)))
             + FILTER % ('grain', GRAIN % stitch) + '</defs></svg>'
             + '<div style="left:0;top:0;width:%dpx;height:%dpx;filter:url(#rough)"></div>' % (3 * N, 3 * N)
             + '<div style="left:0;top:%dpx;width:%dpx;height:%dpx;filter:url(#grain)"></div>' % (3 * N, N, N), 3 * N, 4 * N)
    L = a[N:2 * N, N:2 * N, 0]          # 요철 조명값(회색)
    assert np.abs(a[N:2 * N, N:2 * N] - a[:N, :N])[2:-2, 2:-2].max() == 0, '요철이 512 주기가 아님'   # 화면 맨 가장자리 2px 는 조명이 달라서 뺌
    # 2) 요철(stone.webp): v24 겹침 overlay 50% 를 그대로 계산(어두운 바탕 B<.5 에서는 B×(0.5+L)) → 반투명 흰색 한 층
    #    shortcut: 보통 겹침으로 깔 수 있게 바탕 밝기를 BASE 로 고정함. 카드 면 색을 크게 바꾸면 BASE 를 맞춰 다시 구울 것
    t = BASE * (.5 + L)
    white = t >= BASE
    alpha = np.where(white, (t - BASE) / (1 - BASE), 1 - t / BASE)
    rgba = np.dstack([np.repeat((white * 255).astype(np.uint8)[..., None], 3, 2), np.round(alpha * 255).astype(np.uint8)])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    Image.fromarray(rgba, 'RGBA').save(out, quality=90, method=6)   # 색은 흰색 한 가지라 손실 압축이어도 그대로, 알파는 무손실로 들어감
    print('ok', out, os.path.getsize(out), 'bytes', 'L %.3f±%.3f' % (L.mean(), L.std()), 'white %.0f%%' % (white.mean() * 100))
    # 3) 반점(grain.webp): 검정 위에 찍었으니 값 = 알파. 흰색 + 그 알파 그대로 → CSS 에서 opacity 로 세기를 준다(v24: 면 .16, 그림 위 .35, 옆면 .22).
    #    요철과 따로 두는 이유: 반점은 카드가 줄어도 화면 픽셀 1:1 로 그려야 까슬하고, 면·그림 위 두 층이 같은 자리에 겹쳐야 v24 만큼 거칠다
    grain = os.path.join(os.path.dirname(out), 'grain.webp')
    ga = np.round(a[3 * N:, :N, 0] * 255).astype(np.uint8)
    Image.fromarray(np.dstack([np.full((N, N, 3), 255, np.uint8), ga]), 'RGBA').save(grain, quality=90, method=6)
    print('ok', grain, os.path.getsize(grain), 'bytes', 'alpha %.3f±%.3f' % (ga.mean() / 255, ga.std() / 255))

    if cmp_png:
        url = 'file:///' + out.replace('\\', '/'); gurl = 'file:///' + grain.replace('\\', '/')
        face = 'width:230px;height:321.3px;border-radius:12px;overflow:hidden;'
        c = shot(tmp, 'cmp', '<style>.v{%sbackground:%s}.v::before{content:"";position:absolute;inset:0;filter:url(#rough);opacity:.5;mix-blend-mode:overlay}'
                 '.v::after{content:"";position:absolute;inset:0;filter:url(#grain);opacity:.16}p{position:absolute;margin:0;color:#888;font:12px sans-serif}</style>' % (face, FACE)
                 + '<svg width="0" height="0" style="position:absolute"><defs>' + FILTER % ('rough', ROUGH % ('', '')) + FILTER % ('grain', GRAIN % '') + '</defs></svg>'
                 + '<p style="left:20px;top:4px">v24 필터</p><p style="left:270px;top:4px">stone + grain .16</p><p style="left:520px;top:4px">타일만(회색 바탕)</p><p style="left:20px;top:352px">2×2 반복(카드 바탕색 위)</p>'
                 + '<div class="v" style="left:20px;top:22px"></div>'
                 + '<div style="left:270px;top:22px;%sbackground:url(%s) 0 0/512px,%s"></div>' % (face, url, FACE)
                 + '<div style="left:270px;top:22px;%sbackground:url(%s) 0 0/512px;opacity:.16"></div>' % (face, gurl)
                 + '<div style="left:520px;top:22px;%sbackground:url(%s) 0 0/512px,#808080"></div>' % (face, url)
                 + '<div style="left:0;top:370px;width:1024px;height:1024px;background:url(%s) 0 0/512px,#1c1d20"></div>' % url, 1024, 1394)
        Image.fromarray((c * 255).astype(np.uint8)).save(cmp_png)
        lum = lambda x0: c[42:323, x0 + 20:x0 + 210].mean(2)   # 둥근 모서리 안쪽만
        v, s = lum(20), lum(270)
        print('face  v24 %.4f±%.4f  tile %.4f±%.4f' % (v.mean(), v.std(), s.mean(), s.std()))
        assert abs(v.mean() - s.mean()) < .01, '타일을 깐 면의 밝기가 v24 와 다름'
