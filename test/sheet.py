import sys,glob
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]));W=int(sys.argv[2]) if len(sys.argv)>2 else 930;c=2 if W>600 else 4
im=[Image.open(f).convert('RGB') for f in fs];im=[i.resize((W,i.height*W//i.width)) for i in im];h=im[0].height
s=Image.new('RGB',(W*c,h*-(-len(im)//c)))
for n,i in enumerate(im):s.paste(i,(n%c*W,n//c*h))
s.save('test/out/sheet.png')
