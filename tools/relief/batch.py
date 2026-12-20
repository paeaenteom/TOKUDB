"""작품 하나의 부조 이미지를 통째로 만든다. 이미 있는 결과는 건너뛴다(--force 로 다시 만듦).
사용: python -I tools/relief/batch.py <작품 slug> [--out 폴더=public/DB] [--only 이름 ...] [--force]
  --only: 괴인 jp · 이미지 파일 이름(확장자 X) 중 맞는 것만. 예: --only 黄金仮面 MomoRanger
  빌런: cut.py birefnet-general → (fixes.json 에 있으면 fix.py) → 폭 600(LANCZOS, PNG) → relief.py .6 1.6 photo
  히어로: flat.py 5(임시 .webp) → relief.py [--sat]
결과 위치는 src/lib/model.ts 의 reliefPath 와 같은 규칙: img/<slug>/<dir>/<file> → img/<slug>/relief/<dir>/<file>.webp"""
import sys, os, re, json, argparse, subprocess, tempfile
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))
DB = os.path.join(root, 'public', 'DB')
SAT = {'MomoRanger': '1.35'}   # 바래면 흰색처럼 보이는 밝은 슈트만 채도 보정(파일 이름 기준)

ap = argparse.ArgumentParser()
ap.add_argument('slug'); ap.add_argument('--out', default=DB); ap.add_argument('--only', nargs='*'); ap.add_argument('--force', action='store_true')
a = ap.parse_args()

def find(o):   # dex.json 어디에 있든 slug 로 작품을 찾음
    if isinstance(o, dict):
        if o.get('slug') == a.slug and 'members' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
work = find(json.load(open(os.path.join(root, 'data', 'dex.json'), encoding='utf-8')))
assert work, 'dex.json 에 없는 slug: ' + a.slug
fixes = json.load(open(os.path.join(here, 'fixes.json'), encoding='utf-8'))

stem = lambda img: os.path.splitext(os.path.basename(img))[0]
src = lambda img: os.path.join(DB, img)
dst = lambda img: os.path.join(a.out, re.sub(r'\.[^./]+$', '.webp', re.sub(r'^(img/[^/]+)/', r'\1/relief/', img)))
want = lambda img, *names: (not a.only or any(n in a.only for n in (stem(img), *names))) and (a.force or not os.path.exists(dst(img)))
def run(script, *args):
    print('>', script, *[os.path.basename(x) for x in args], flush=True)
    subprocess.run([sys.executable, '-I', os.path.join(here, script), *args], check=True)

vill = list({k['img']: k['jp'] for k in work.get('kaiju', []) if k.get('img') and want(k['img'], k['jp'])}.items())
hero = [i for i in dict.fromkeys(m.get('imgAlt') for m in work['members']) if i and want(i)]
print(a.slug, '빌런', len(vill), '히어로', len(hero), '→', a.out)
fails = []
def relief(img, tmp_in, *args):   # relief.py 는 저장한 뒤에 선 비율을 검사하므로, 실패하면 결과를 지워 다음 실행 때 다시 하게 함
    os.makedirs(os.path.dirname(dst(img)), exist_ok=True)
    try: run('relief.py', tmp_in, dst(img), *args)
    except subprocess.CalledProcessError:
        if os.path.exists(dst(img)): os.remove(dst(img))
        raise
with tempfile.TemporaryDirectory() as tmp:
    cut = [src(img) for img, jp in vill if jp not in fixes]
    if cut: run('cut.py', 'birefnet-general', tmp, *cut)   # 모델을 한 번만 올림
    for img, jp in vill:
        try:
            png = os.path.join(tmp, stem(img) + '.png')
            if jp in fixes: run('fix.py', src(img), png, jp)
            im = Image.open(png).convert('RGBA')
            im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS).save(png)   # PNG 여야 함(무손실)
            relief(img, png, '.6', '1.6', 'photo')
        except Exception as e: fails.append((jp, e))
    for img in hero:
        try:
            assert 'A' in Image.open(src(img)).getbands(), '배경이 투명한 그림이 아님'
            flat = os.path.join(tmp, 'flat_' + stem(img) + '.webp')   # .webp 여야 함: 손실 압축 잔무늬가 선으로 잡힌 것이 승인된 모양
            run('flat.py', src(img), flat, '5')
            relief(img, flat, *(['--sat', SAT[stem(img)]] if stem(img) in SAT else []))
        except Exception as e: fails.append((stem(img), e))
for n, e in fails: print('실패', n, e)
print('끝. 만든 것', len(vill) + len(hero) - len(fails), '실패', len(fails))
sys.exit(1 if fails else 0)
