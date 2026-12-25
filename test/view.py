"""찍은 장면 모아 보기: python test/view.py 태그 [칸너비] [열]"""
import glob,sys
from PIL import Image
f=sorted(sum((glob.glob(f'test/out/{t}-*.png') for t in sys.argv[1].split(',')),[]),key=lambda p:(p.rsplit('-',1)[0],int(p.rsplit('-',1)[1][:-4])))
W=int(sys.argv[2]) if len(sys.argv)>2 else 930;c=int(sys.argv[3]) if len(sys.argv)>3 else 2
im=[Image.open(p).convert('RGB') for p in f];h=im[0].height*W//im[0].width
s=Image.new('RGB',(W*c,h*-(-len(im)//c)))
for i,p in enumerate(im):s.paste(p.resize((W,h)),(i%c*W,i//c*h))
s.save('test/out/view.png')
