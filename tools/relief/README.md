# 부조 이미지 도구 (로컬 전용)

카드에 올리는 석판 부조 그림을 만드는 Python 도구. Vercel 빌드에서는 돌리지 않고, 결과 webp를 저장소에 넣는다.
제작: paeaenteom

## 준비
- Python 3.13 + `numpy`, `opencv-python`, `pillow`, `rembg[cpu]` 2.0.94 (모델 `birefnet-general` 약 1GB, `~/.rembg/models`)
- 실행은 `python -I`. 경로는 인수로 넘긴다.

## 한 번에 돌리기
```
python -I tools/relief/batch.py <작품 slug> [--out 폴더] [--only 이름 ...] [--force]
```
- `data/dex.json`에서 작품을 찾아 `members[].imgAlt`(히어로)·`kaiju[].img`(빌런)를 부조로 만든다.
- 결과 위치 = `src/lib/model.ts`의 `reliefPath`: `img/<slug>/<dir>/<file>` → `public/DB/img/<slug>/relief/<dir>/<file>.webp`
- 이미 있는 결과는 건너뛴다. 다시 만들려면 `--force`. 시험은 `--out <다른 폴더> --only 黄金仮面`처럼.
- 빌런 1장 약 50초(CPU, 모델 올리는 시간 포함). `cut.py`·`fix.py`는 스스로 우선순위를 낮춘다.

## 순서와 고정값 (승인된 결과와 픽셀까지 같게 나오는 값)
| 대상 | 순서 |
|---|---|
| 빌런 | `cut.py birefnet-general` → (`fixes.json`에 있으면 `fix.py`) → 폭 600, LANCZOS, **PNG** → `relief.py <in> <out> .6 1.6 photo` |
| 히어로 | `flat.py <in> <tmp.webp> 5` (임시 파일은 **.webp**) → `relief.py <tmp> <out>` |
| 모모레인저 | 히어로와 같고 `relief.py`에 `--sat 1.35` (밝은 색 V>180만 채도 곱). `batch.py`의 `SAT` 표 |

- 히어로 원본은 배경이 투명해야 한다(`batch.py`가 검사).
- `fixes.json`: `{"<괴인 jp>": [[x,y],...]}` — 배경 제거가 틀린 괴인을 손으로 그린 다각형(원본 픽셀 좌표)으로 한 번 더 자른다.

## 파일
- `cut.py` 배경 제거 · `fix.py` 다각형으로 고침 · `flat.py` 납작한 색 면 · `weather.py` 바랜 페인트(`relief.py`가 부름) · `relief.py` 음각 선 + 바랜 채색
- `stone.py <출력 stone.webp> [비교.png]` — v24 카드의 돌 질감(SVG 필터 `#rough`·`#grain`)을 512×512 이음매 없는 타일 두 장으로 굽는다(헤드리스 Edge 필요). 결과 `public/img/stone.webp`(요철) + 같은 폴더 `grain.webp`(반점).
  ```css
  /* 면 */   background: url(/img/stone.webp) 0 0/512px, radial-gradient(120% 80% at 30% 15%,#2a2c30,#141518 60%,#0c0d0f);
  /* 반점 */ background: url(/img/grain.webp) 0 0/512px; opacity: .16; /* 면 .16 · 그림 위 .35 · 옆면 .22 */
  ```
  둘 다 반투명 흰색 한 층이라 블렌드 모드 없이 깔면 된다. 반점은 카드 배율을 되돌려 화면 픽셀 1:1 로 그린다(`src/work/work.css`). 요철은 바탕 밝기 0.10 기준으로 구워서, 카드 면 색을 크게 바꾸면 `BASE`를 맞춰 다시 굽는다.
