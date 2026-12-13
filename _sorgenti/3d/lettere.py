# contorni dei simboli (Bodoni Moda 500, il carattere dello studio) per l'estrusione 3D
import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from shapely.geometry import Polygon
from shapely.ops import unary_union
f=TTFont('/home/claude/sito-im-partners/fonts/barlow-condensed-latin-600-normal.woff2'); gs=f.getGlyphSet(); cm=f.getBestCmap()
def lerp(a,b,t): return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def contours(ch):
    p=RecordingPen(); gs[cm[ord(ch)]].draw(p); out=[]; cur=[]; last=None
    for op,args in p.value:
        if op=='moveTo': cur=[args[0]]; last=args[0]
        elif op=='lineTo': cur.append(args[0]); last=args[0]
        elif op=='qCurveTo':
            pts=list(args); on=last
            for i in range(len(pts)-1):
                c=pts[i]; e=pts[i+1] if i==len(pts)-2 else lerp(pts[i],pts[i+1],.5)
                for k in range(1,7): t=k/6; cur.append(lerp(lerp(on,c,t),lerp(c,e,t),t))
                on=e
            last=on
        elif op=='curveTo':
            c1,c2,e=args
            for k in range(1,10):
                t=k/9; m=1-t
                cur.append((m**3*last[0]+3*m*m*t*c1[0]+3*m*t*t*c2[0]+t**3*e[0], m**3*last[1]+3*m*m*t*c1[1]+3*m*t*t*c2[1]+t**3*e[1]))
            last=e
        elif op in ('closePath','endPath'):
            if len(cur)>2: out.append(cur)
            cur=[]
    return out
res={}
for ch in 'IM':
    cs=contours(ch)
    def area(c): return sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c)))/2
    big=max(cs,key=lambda c:abs(area(c))); sg=1 if area(big)>0 else -1
    outer=unary_union([Polygon(c).buffer(0) for c in cs if area(c)*sg>0])
    holes=[Polygon(c).buffer(0) for c in cs if area(c)*sg<0]
    g=outer.difference(unary_union(holes)) if holes else outer   # riempimento come nel carattere
    g=g.simplify(0.8)
    geoms=[g] if g.geom_type=='Polygon' else list(g.geoms)
    res[ch]=[{"o":[[round(x,1),round(y,1)] for x,y in list(q.exterior.coords)[:-1]],"h":[[[round(x,1),round(y,1)] for x,y in list(h.coords)[:-1]] for h in q.interiors]} for q in geoms if q.area>50]
    print(ch,len(res[ch]),[len(s['h']) for s in res[ch]])
import cv2,numpy as np
im=np.zeros((240,1200),np.uint8)
for i,ch in enumerate(res):
    for sh in res[ch]:
        for ring,col in [(sh['o'],255)]+[(h,0) for h in sh['h']]:
            pts=np.array([[i*240+20+x*0.2, 220-(y*0.2)] for x,y in ring],np.int32)
            cv2.fillPoly(im,[pts],col)
cv2.imwrite('glyphs_im.png',im)
open('src/im-data.js','w').write('export default '+json.dumps(res,separators=(',',':'))+';')
