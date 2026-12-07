# Crop each hero render to its alpha bounds plus a margin for the drop shadow.
import sys, glob
from PIL import Image
for f in glob.glob(sys.argv[1] + '/*.png'):
    im = Image.open(f); bb = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    if not bb: continue
    p = 24; im.crop((max(0, bb[0]-p), max(0, bb[1]-p), min(im.width, bb[2]+p), min(im.height, bb[3]+p))).save(f)
print('trimmed')
