"""Original small pixel sets for the print-shop animatic, all drawn on their native grid."""
from pathlib import Path
from PIL import Image,ImageDraw
import random
root=Path(__file__).resolve().parents[1]/'media'
def room(study=False):
    im=Image.new('RGB',(320,180),'#252d32');d=ImageDraw.Draw(im)
    def b(box,col): d.rectangle(box,fill=col)
    b((0,0,319,117),'#42524e' if not study else '#37454e')
    for x in range(2,320,24):
        b((x,0,x,117),'#3c4947' if not study else '#313d45')
    b((0,0,319,6),'#1f292b');b((0,7,319,8),'#676f61')
    # Left window, deep sill and the far city in late afternoon.
    b((12,17,83,82),'#273535');b((15,20,80,77),'#aab49a');b((17,22,78,75),'#9db6a9')
    b((17,48,78,74),'#bbbd99');b((53,30,61,37),'#e8d499')
    rng=random.Random(22)
    for x in range(17,77,6):
        ht=rng.randrange(6,19);b((x,75-ht,min(x+5,77),75),'#758b82')
    b((46,21,48,77),'#465a52');b((16,50,79,52),'#4e6258');b((9,79,86,83),'#788171')
    # Pegboard, clipped swatches and a press/paper rack.
    b((108,18,237,81),'#313e3b');b((110,20,234,78),'#4c5c51')
    for x in range(114,234,6):
        for y in range(24,78,6): b((x,y,x,y),'#35483e')
    for x,y,w,h,c in [(122,28,13,20,'#a2aa90'),(138,32,11,17,'#8d9986'),(206,48,16,20,'#969d86')]:
        b((x+1,y+2,x+w+2,y+h+2),'#35443c');b((x,y,x+w,y+h),c);b((x+w//2-1,y-1,x+w//2+1,y+1),'#343f3a')
    b((264,18,302,21),'#202c2c');b((282,21,283,33),'#222e30')
    d.polygon([(269,39),(273,33),(292,33),(296,39)],fill='#84917e');b((270,40,296,41),'#c8c5a4')
    b((0,105,319,138),'#424941');b((0,109,319,115),'#948970');b((0,117,319,120),'#343e39')
    for x in [12,98,197,301]:b((x,121,x+4,138),'#2a342f')
    for j in range(4):b((248+j%2,102-j*3,288+j%2,104-j*3),['#b5b59a','#77867a'][j%2])
    b((0,139,319,179),'#303b36');b((0,138,319,139),'#74806d')
    for y in [153,172]:
        b((0,y,319,y),'#354039')
    for x in [21,85,171,250,299]:b((x,143,x+9,143),'#465147')
    if study:
        b((91,13,239,91),'#263432');b((95,17,235,87),'#435951')
        for x in range(102,234,9):b((x,31,x+1,31),'#52645b')
    return im
room().save(root/'print-room.png');room(True).save(root/'review-room.png')
def face_atlas(reviewer):
    cells=[]
    for pose in ['idle','watch','scan','pause','point','ok']:
        im=Image.new('RGBA',(48,48));d=ImageDraw.Draw(im)
        ink='#293434';skin='#efc28b';light='#f6d5a5';hair='#564435' if not reviewer else '#45443b'
        coat='#a8754e' if not reviewer else '#618878'; hi='#c99361' if not reviewer else '#85a694'
        def r(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),fill=c)
        def shape(pts,col):d.polygon(pts,fill=col)
        # Fixed stance, two shoes, shoulders and coat. Pose actions redraw the complete figure.
        r(14,37,8,8,ink);r(25,37,8,8,ink);r(13,43,10,3,ink);r(25,43,11,3,ink)
        r(16,38,5,5,'#596461');r(26,38,5,5,'#596461');r(13,43,6,1,'#8a8067');r(26,43,6,1,'#8a8067')
        shape([(16,26),(29,26),(34,29),(33,37),(30,40),(15,40),(11,36),(13,29)],ink)
        shape([(16,28),(28,28),(31,30),(30,37),(15,37),(14,34)],coat)
        r(17,29,3,7,hi);r(25,29,2,8,'#4b5b50');r(23,34,1,1,'#e4bd7b')
        dy=1 if pose=='pause' else -1 if pose=='ok' else 0
        def head(x,y,w,h,col):r(x,y+dy,w,h,col)
        head(11,8,20,2,ink);head(8,10,26,3,ink);head(6,13,30,10,ink);head(8,23,26,4,ink);head(12,26,17,3,ink)
        head(8,13,25,10,hair);head(10,10,20,5,hair);head(11,12,10,2,'#806448')
        head(17,14,16,10,skin);head(15,17,6,6,skin);head(18,23,13,3,skin);head(24,26,5,3,skin)
        head(18,13,13,3,hair);head(13,14,6,4,hair);head(31,19,4,4,skin)
        eye=1 if pose=='watch' else 0
        head(26+eye,17,2,3,ink);head(19,17,2,3,ink);head(31,23,2,1,ink)
        if reviewer:
            head(8,11,7,4,'#b4b5a3');head(16,17,17,1,ink);head(18,17,1,5,ink);head(24,17,1,4,ink);head(31,17,1,4,ink)
            head(18,21,6,1,ink);head(26,21,6,1,ink)
        else:
            head(8,10,3,2,'#89684b');head(16,9,6,2,'#987453')
        r(10,30,5,7,ink);r(11,31,3,4,coat);r(11,35,3,3,skin)
        if pose in ('scan','point'):
            r(30,29,6,5,ink);r(32,27,6,5,ink);r(33,26,6,4,skin);r(37,26,4,2,skin)
            if pose=='scan':
                r(38,17,7,12,ink);r(39,18,5,8,'#a9c7ba');r(39,21,5,1,'#517c77');r(40,27,2,1,'#b4a78b')
        elif pose=='pause':
            r(30,29,6,5,ink);r(32,24,4,7,skin);r(29,24,6,3,skin)
        elif pose=='ok':
            r(31,26,6,6,ink);r(34,21,6,7,ink);r(35,21,4,5,skin);r(36,19,3,3,skin)
        else:
            r(30,30,5,7,ink);r(31,31,3,4,coat);r(31,35,3,3,skin)
        cells.append(im)
    atlas=Image.new('RGBA',(48*len(cells),48))
    for i,im in enumerate(cells):atlas.paste(im,(48*i,0))
    return atlas
face_atlas(False).save(root/'maker.png');face_atlas(True).save(root/'reader.png')
def poster(version):
    im=Image.new('RGB',(128,90),'#272f2d');d=ImageDraw.Draw(im)
    d.rectangle((2,2,124,85),fill='#ebe2c7');d.rectangle((4,4,122,83),outline='#b3ad93')
    d.rectangle((10,11,22,12),fill='#596651');d.rectangle((10,14,39,15),fill='#939780')
    main= '#799c8b' if version==0 else '#a29aca'
    d.rectangle((86,9,116,61),fill=main)
    d.rectangle((99,17,106,24),fill='#ead9a4')
    d.polygon([(86,49),(95,35),(104,45),(111,31),(116,36),(116,60),(86,60)],fill='#4a675e')
    d.rectangle((10,52,53,53),fill='#889180');d.rectangle((10,57,42,58),fill='#a8ad97')
    d.rectangle((10,70,61,71),fill='#727c6b');d.rectangle((10,74,47,75),fill='#9a9e88')
    # A small symbolic scan target. The animatic does not link to a live service.
    qx,qy=103,65;rng=random.Random(15 if version<2 else 81)
    d.rectangle((qx-2,qy-2,qx+13,qy+13),fill='#faf4db')
    for y in range(12):
        for x in range(12):
            if rng.randrange(2):d.point((qx+x,qy+y),fill='#354438')
    for dx,dy in [(0,0),(8,0),(0,8)]:
        d.rectangle((qx+dx,qy+dy,qx+dx+3,qy+dy+3),fill='#324537')
        d.point((qx+dx+1,qy+dy+1),fill='#eae5cd')
    return im.resize((512,360),Image.Resampling.NEAREST)
for i in range(3):poster(i).save(root/f'proof-{i}.png')
