import json
from pathlib import Path
from PIL import Image
folder=Path('out/animatic')
keys=[1210,2400,4241,5461,8069,10522,11302,13642,15232,16459,18824,20344]
numbers=[int(f.stem) for f in folder.glob('*.jpg')]
sheet=Image.new('RGB',(1440,1080))
for n,key in enumerate(keys):
 frame=min(numbers,key=lambda i:abs(i-key))
 sheet.paste(Image.open(folder/f'{frame}.jpg').resize((480,270)),(480*(n%3),270*(n//3)))
sheet.save('out/contact.jpg',quality=95)
