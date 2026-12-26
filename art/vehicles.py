"""Road, rail, water and cabin assets. See fleet.py for the Blender setup."""
from sleeper import coach
from fleet import start, finish, loft, beam, box, strip, cos, sin, pi

def wheels(x,y,z,r):
    for s in [-1,1]:
        for radius,depth,mat in [(1,.13,'rubber'),(.68,.147,'aluminium'),(.57,.16,'graphite'),(.42,.18,'chrome'),(.22,.2,'graphite')]:
            beam(mat,(s*(x-.22),y,z),(s*(x+depth),y,z),r*radius,36)
        for i in range(10):
            a=i*pi*.2
            u,v=y+.32*r*cos(a),z+.32*r*sin(a)
            beam('rubber',(s*(x+.175),u,v),(s*(x+.187),u,v),.033,8)

def train(car=False):
    start()
    # Rounded high-speed nose, tapered in both height and width.
    if car:
        loft('pearl',[(-10.4,.91,1.7,1.8),(10.4,.91,1.7,1.8)],.553)
    else: loft('pearl',[(-15,-.15,.23,.1),(-14.94,-.15,.72,.27),(-14.68,-.115,1.1,.46),(-14.1,-.073,1.315,.68),(-13,.048,1.47,.868),(-11.7,.22,1.55,1.066),(-10.5,.51,1.644,1.33),(-9.3,.768,1.662,1.63),(-7.9,.89,1.69,1.77),(-6,.91,1.7,1.8),(10.35,.91,1.7,1.8),(10.42,.91,1.65,1.76)],.553)
    if not car: box('glass',0,1.793,-10.68,2.465,.32,3.1,.159,rx=-.421)
    if not car: box('pearl',0,1.94,-10.7,.057,.055,3.03,rx=-.421)
    box('graphite',0,-.74,.62,3.06,.44,19.8,.16)
    for z in [-8.1,-6.5,6.66,8.26]:
        wheels(1.15,-.94,z,.46)
    for s in [-1,1]:
        box('midnight',s*1.693,1.21,1,.032,1.08,18.61,.014)
        for j in range(15):
            box('glass',s*1.72,1.23,-6.07+j*1.04,.053,.76,.888,.026)
        box('ocean',1.696*s,.47,1,.056,.21,18.56,.027)
        box('aqua',1.694*s,.285,1,.041,.048,18.54)
        for z in [-7.13,9.11]:
            box('aluminium',1.698*s,.769,z,.087,2.24,.976,.042)
            box('pearl',1.733*s,.769,z,.04,2.17,.906,.019)
            box('tint',1.76*s,1.25,z,.06,.79,.5,.029)
        if car: continue
        for i in range(22):
            u=i/22
            box('ocean',s*(1.68-.632*u*u),.47-.671*u,-8.25-6.31*u,.066,.21-.105*u,.33,rx=-.1,ry=s*.178*u)
        box('glass',.947*s,.36,-13.51,.46,.162,.828,.081,rx=-.255,ry=-s*.37)
        box('lamp',.93*s,.387,-13.64,.36,.149,.68,.072,rx=-.25,ry=-s*.37)
    for z in [-1.5,6]:
        box('aluminium',0,2.73,z,1.74,.19,2.7,.082)
        for k in range(13):
            box('graphite',0,2.835,z-1+k*.16,1.36,.009,.081)
    box('graphite',0,.79,10.53,3.05,3.15,.33,.14)
    for s in [-1,1]:
        beam('graphite',(.48*s,2.76,2.25),(.48*s,3.37,4),.057)
        beam('graphite',(.48*s,3.37,4),(.48*s,4.06,2.67),.053)
    box('graphite',0,4.06,2.67,2.69,.073,.12)
    finish('car' if car else 'express')

def ferry():
    start()
    for y0,y1,w0,w1,mat in [(-1,-.04,.79,1,'midnight'),(-.04,.4,1,1.02,'ocean'),(.4,1.01,1.02,1.05,'pearl')]:
        rings=[]
        for y,w in [(y0,w0),(y1,w1)]:
            rings.append([(x*w,y,z-(1.1*y if z<0 else 0)) for x,z in [(0,-11.7),(1.22,-10.36),(2.23,-8.1),(2.72,-5.4),(2.72,8.6),(2.36,9.46),(-2.36,9.46),(-2.72,8.6),(-2.72,-5.4),(-2.23,-8.1),(-1.22,-10.36)]])
        strip(mat,rings,False)
    for k in range(3):
        y=1.52+k*1.18
        d,w=[16.6,15.45,11.31][k],2.45-.16*k
        box('ceramic',0,y,.33,w*2,1.16,d,.125)
        box('pearl',0,y+.56,.3,2*w+.43,.19,d+.37,.09)
        for s in [-1,1]:
            for j in range(int(d/.77)):
                box('glass',s*w,y,-d/2+.83+j*.77,.05,.58,.666,.024)
            for j in range(21):
                box('pearl',s*(w+.13),y+.84,-d/2+.35+j*d/20,.032,.54,.032)
            box('chrome',s*(w+.13),y+1.12,.35,.038,.038,d)
        for j in range(7):
            box('glass',(j-3)*.574,y,.323-d/2,.519,.64,.042,.021)
    box('ceramic',0,4.92,-3.9,4.67,1.17,3.96,.16)
    box('glass',0,5,-4.1,4.71,.69,3.99,.088)
    for x in range(-3,4):
        box('pearl',x*.63,5,-6.113,.061,.75,.068)
    box('ceramic',0,5.45,-4.1,5.05,.15,4.29,.065)
    beam('pearl',(0,5.48,-4),(0,7.42,-4),.066)
    box('pearl',0,6.67,-4,2.62,.139,.2)
    box('ocean',0,5,3.42,2.2,2.28,2.11,.34,rx=.21)
    box('graphite',0,6.04,3.69,2.14,.28,2.07,.13)
    for s in [-1,1]:
        for z in [-3,1,5]:
            box('copper',s*2.36,2.69,z,.58,.67,3.14,.28)
            box('ceramic',s*2.36,3,z,.51,.11,2.52,.05)
        for j in range(18):
            beam('glass',(s*2.72,.693,-5.34+j*.77),(s*2.87,.693,-5.34+j*.77),.122,12)
    finish('ferry')

def furniture():
    start()
    for s in [-1,1]:
        box('trim',s*.358,.351,-.026,.117,.548,.683,.057)
        box('upholstery',s*.36,.618,-.047,.131,.103,.697,.048)
        beam('chrome',(s*.36,.668,-.27),(s*.36,.677,-.27),.055,20)
        beam('rubber',(s*.36,.678,-.27),(s*.36,.681,-.27),.047,20)
        box('upholstery',s*.256,.809,.181,.113,.538,.208,.052,rx=.162)
        box('graphite',s*.215,.12,0,.111,.24,.58,.02)
        for i in range(11):
            box('piping',.24*s,.51,-.304+i*.041,.003,.003,.022)
    box('trim',0,.29,-.01,.619,.229,.61,.086)
    box('upholstery',0,.423,-.069,.603,.178,.622,.084,rx=.045)
    box('upholstery',0,.765,.25,.61,.808,.165,.081,rx=.152)
    for j in range(4):
        box('upholstery',0,.61+j*.097,.117+j*.016,.46,.126,.112,.054,rx=.164)
    box('upholstery',0,1.049,.182,.525,.244,.167,.08,rx=.152)
    box('trim',0,.883,.37,.435,.276,.041,.019,rx=.152)
    box('graphite',0,.641,.346,.436,.178,.026,.012,rx=.152)
    box('aluminium',0,.717,.378,.057,.019,.016,.007)
    finish('recliner')
if __name__=='__main__':
    coach()
    train()
    train(True)
    ferry()
    furniture()
