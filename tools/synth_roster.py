"""Synthetic roster screenshot for tests: placeholder names only, row 28 = Dr. Navarro's confirmed January 2027 row."""
import sys, random
from PIL import Image, ImageDraw, ImageFont
random.seed(7)
ND=31; CW=34; RH=26; NAMEW=330; X0=NAMEW+40; TOP=90
COL={'B':(66,133,244),'P':(153,0,255),'R':(234,67,53),'Y':(255,255,0)}
MINE='RxxRRRBYYYRRRRRxxBRRRBxxRRRRRBx'
groups=[9,3,6,6,6]   # psych cons, neuro cons, residents
rows=[]
for i in range(30):
    if i==27: rows.append(list(MINE)); continue
    r=[]
    for d in range(ND):
        we=(d+5)%7 in (1,2)   # Jan 1 2027 is a Friday -> d=1,2 weekend
        if i<12: r.append(random.choice('xxxo' if we else 'RRRRxo'))
        else: r.append('x' if we else 'R')
    rows.append(r)
# fixed things the tests look for (0-based day index)
rows[0][6]='B'; rows[1][6]='R'; rows[2][6]='o'; rows[10][6]='o'; rows[3][6]='x'
rows[4][17]='B'; rows[9][17]='o'; rows[5][21]='R'; rows[6][21]='o'; rows[7][29]='B'; rows[8][29]='o'
rows[0][3]='R'; rows[1][3]='o'; rows[2][3]='x'      # an 8h day of hers: one consultant on 8h, one OC
for d,(a,b) in {6:(14,20),17:(15,22),21:(16,23),29:(18,24)}.items(): rows[a][d]='B'; rows[b][d]='P'
W=X0+ND*CW+4+5*CW+20; H=TOP+30*RH+len(groups)*3+40
im=Image.new('RGB',(W,H),'white'); g=ImageDraw.Draw(im)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
g.text((20,20),'WORK SCHEDULE  JANUARY 2027 (synthetic test image)',fill='black',font=f)
for d in range(ND): g.text((X0+d*CW+9,TOP-22),str(d+1),fill='black',font=f)
y=TOP; g.rectangle([0,y-3,W,y-1],fill='black'); i=0
names=[]
for gi,n in enumerate(groups):
    for j in range(n):
        nm=('Consultant %s Psy%d, MD'%('ABCDEFGHI'[j],j+1) if gi==0 else 'Consultant %s Neuro%d, MD'%('JKL'[j],j+1) if gi==1 else 'Resident %s Res%d, MD'%(chr(65+(i-12)%26),i+1))
        if i==27: nm='Ma. Isabella P. Navarro, MD'
        names.append(nm)
        g.text((8,y+6),'%d'%(i+1),fill='black',font=f); g.text((44,y+6),nm,fill='black',font=f)
        tot=0
        for d in range(ND):
            c=rows[i][d]; x=X0+d*CW
            if c in COL:
                g.rectangle([x,y,x+CW-1,y+RH-1],fill=COL[c]); tot+={'B':3,'P':2}.get(c,1)
                g.text((x+9,y+6),{'B':'24','P':'16','R':'8','Y':'A'}[c],fill='white' if c!='Y' else 'black',font=f)
            elif c=='x': g.text((x+13,y+6),'X',fill='black',font=f)
            elif c=='o': g.text((x+5,y+6),'OC',fill='black',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15))
            g.line([x+CW-1,y,x+CW-1,y+RH-1],fill=(205,205,205))
        g.line([0,y+RH-1,W,y+RH-1],fill=(205,205,205))
        g.text((X0+ND*CW+14,y+6),str(tot),fill='black',font=f)
        y+=RH; i+=1
    g.rectangle([0,y,W,y+2],fill='black'); y+=3
g.rectangle([X0-3,TOP-3,X0-1,y],fill='black'); g.rectangle([X0+ND*CW,TOP-3,X0+ND*CW+2,y],fill='black')
im.save(sys.argv[1]); open(sys.argv[2],'w').write('\n'.join(names)+'\n')
if len(sys.argv)>3:   # Notes/Remarks to go with it (1.4.0): Psy3 is on call on Jan 7 only, so the other OC cells of that row are leave
    open(sys.argv[3],'w').write('Notes/Remarks:\nJan 8-10: Residency Bootcamp\nJan 11 - Foundation Day (Non-working holiday)\nJan 12-13: Training (Drs. C. Psy3, Neuro, Res14)\n\nOn-Call for Weekends, Holidays, Events:\nJan 7 - Dr. Psy3\nJan 9 & 30 - Dr. Psy9\n')
