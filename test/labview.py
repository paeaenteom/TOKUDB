# python test/labview.py 폭 판키 [칸 너비 칸 높이] : 연구실 캡처를 한 장으로
import sys,os
from PIL import Image
w,k=sys.argv[1:3];W,H=map(int,sys.argv[3:5]) if len(sys.argv)>3 else (600,345);n=1800//W
F=[p for i in range(24) if os.path.exists(p:=f'test/out/lab{w}_{k}-{i}.png')]
s=Image.new('RGB',(1800,H*-(-len(F)//n)))
for i,x in enumerate(F):s.paste(Image.open(x).convert('RGB').resize((W,H)),(i%n*W,i//n*H))
s.save('test/out/view.png');print(len(F))
