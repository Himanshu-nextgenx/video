from PIL import Image
from zipfile import ZipFile
from io import BytesIO
z=ZipFile('proof/earth.zip')
im=Image.open(BytesIO(z.read(next(f for f in z.namelist() if f.endswith('tif')))))
print(im.size)
im.resize((4096,2048)).save('public/relief.jpg',quality=95)
