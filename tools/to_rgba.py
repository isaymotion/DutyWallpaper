import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); open(sys.argv[2], 'wb').write(im.tobytes()); print(im.width, im.height)
