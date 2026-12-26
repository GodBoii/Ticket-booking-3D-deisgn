"""Malabar Travels 2+1 sleeper. Floor datum is 1.216 m above the road."""
from math import sin,cos,pi
from fleet import box, beam, mesh, palette, start, finish, strip

palette.update({
    'sapphire':('102d52',.23,.24),'coachblue':('20567c',.24,.25),
    'honey':('e8ad56',.28,.48),'brass':('b87538',.32,.58),
    'recess':('080f19',.58,.08),'tyre':('28292c',.84,.02),
    'drape':('99735b',.89,.01),'shade':('58463f',.91,.02),
    'screen':('142439',.1,.41),'curtainGlass':('285371',.12,.32),
    'redlens':('bd191e',.18,.11),'cabinGlow':('ffcc84',.28,.02),
})

def wheel(s,z):
    # Separate ribs, tread channels, wheel disc and recessed bolt circle.
    def disc(mat,x,d,r,n=48):
        beam(mat,(s*x,-.68,z),(s*(x+d),-.68,z),r,n)
    disc('recess',.91,.351,.503)
    for i in range(5): disc('tyre',.958+i*.059,.052,.536,64)
    for x,d,r,m in [(1.193,.089,.487,'tyre'),(1.281,.006,.447,'rubber'),(1.287,.006,.426,'tyre'),
                    (1.279,.016,.346,'chrome'),(1.295,.01,.317,'graphite'),(1.305,.01,.298,'aluminium'),
                    (1.315,.029,.178,'chrome'),(1.344,.021,.119,'graphite'),(1.365,.015,.087,'chrome')]:
        disc(m,x,d,r)
    for i in range(10):
        a=i*pi/5
        for x,radius,r,m in [(1.316,.239,.044,'recess'),(1.344,.142,.022,'steel'),(1.358,.142,.015,'chrome')]:
            y=-.68+radius*cos(a)
            k=z+radius*sin(a)
            beam('graphite' if m=='steel' else m,(s*x,y,k),(s*(x+.015),y,k),r,12)
    for j in range(30):
        def arc(i):
            a=-.21+i*(pi+.42)/30
            return (s*1.292,-.68+.586*sin(a),z+.586*cos(a))
        beam('rubber',arc(j),arc(j+1),.034,8)
    box('rubber',s*1.086,-.873,z+.581,.35,.298,.045)

def wind(s,y,u,offset=.0):
    return (s*1.275*sin(u*1.57),y,-7.564+.411*(1-cos(u*1.57))+.057*y+.031*y*y-offset)

def endcap():
    rings=[]
    for y,w,z,r in [(-.96,1.16,-7.34,.39),(-.88,1.248,-7.51,.44),(-.54,1.281,-7.6,.44),
                    (-.22,1.294,-7.598,.47),(.02,1.296,-7.533,.45),(.92,1.296,-7.421,.424),
                    (1.96,1.293,-7.202,.392),(2.392,1.249,-7.09,.38),(2.55,1.116,-6.92,.377)]:
        rings.append([(w*sin(j*pi/48),y,z+r*(1-cos(j*pi/48))) for j in range(-24,25)]+[(w,y,-6.715),(-w,y,-6.715)])
    strip('sapphire',rings)
    for s in [-1,1]:
        for mat,start_y,end_y,offset in [('recess',-.126,2.366,.052),('screen',-.033,2.235,.066)]:
            pts=[]
            for i in range(15):
                y=start_y+(end_y-start_y)*i/14
                for j in range(25):
                    pts.append(wind(s,y,j/24*(.94 if mat=='screen' else 1),offset))
            mesh(mat,pts,[(j,j+1,j+26,j+25) for j in range(350) if j%25<24])
        for j in range(18):
            beam('chrome',wind(s,-.121,j/18,.069),wind(s,-.121,(j+1)/18,.069),.014,6)
        for dx in [0,.044]:
            beam('rubber',wind(s,-.048,.149+dx,.098),wind(s,.551,.379+dx,.115),.014)
        beam('rubber',wind(s,.198,.248,.146),wind(s,.887,.535,.141),.025)
        # Swept lamp housings and daytime running light blades.
        box('recess',s*.955,-.389,-7.49,.624,.299,.204,.091,ry=-s*.323,rz=s*.19)
        for k in range(3):
            x=s*(.793+.139*k)
            z=-7.66+k*.043
            y=-.385+.026*k
            for m,r,d in [('chrome',.064,0),('graphite',.053,.009),('lamp',.039,.015)]:
                beam(m,(x,y,z-d+.063),(x,y,z-d),r,20)
        beam('lamp',(s*.706,-.501,-7.685),(s*1.163,-.427,-7.539),.017)
        beam('lamp',(s*1.163,-.427,-7.539),(s*1.197,-.279,-7.503),.017)
        box('recess',s*1.019,-.728,-7.469,.377,.158,.18,.065,ry=-s*.24)
        box('lamp',s*1.015,-.727,-7.572,.2,.037,.034,.014,ry=-s*.24)
        # Long-arm mirrors with separate convex lower glass.
        pts=[(1.182,1.984,-6.84),(1.41,2.039,-7.145),(1.562,2.013,-7.421),(1.611,1.909,-7.626),(1.611,1.625,-7.748)]
        for a,b in zip(pts,pts[1:]):
            beam('sapphire',(s*a[0],*a[1:]),(s*b[0],*b[1:]),.062,16)
        box('coachblue',s*1.61,1.362,-7.779,.217,.724,.226,.094,rx=.106)
        for h,y in [(.391,1.488),(.181,1.171)]:
            box('chrome',s*1.611,y,-7.661,.174,h,.032,.014,rx=.106)
        box('honey',s*1.61,1.323,-7.894,.163,.026,.016)
    box('recess',0,-.693,-7.565,1.516,.381,.151,.071)
    for i in range(6):
        box('graphite',0,-.813+i*.051,-7.647,1.389-.037*i,.017,.032,.007)
    box('chrome',0,-.212,-7.621,1.396,.022,.022)
    box('honey',0,-.726,-7.671,.565,.161,.023)
    box('recess',0,1.946,-7.413,1.869,.316,.131,.055,rx=.141)

def coach():
    start()
    # Low luggage hold between axles, two full rows of windows above it.
    box('sapphire',0,1.201,.15,2.574,2.659,14.42,.156)
    box('recess',0,-.504,.16,1.774,.699,13.889,.099)
    box('sapphire',0,.064,.105,2.611,.435,14.228,.09)
    box('aluminium',0,2.498,.08,2.419,.128,13.917,.061)
    endcap()
    for z in [-3.316,2.195]:
        box('pearl',0,2.598,z,1.856,.221,3.162,.099)
        for j in range(16):
            box('graphite',0,2.715,z-.973+j*.13,1.428,.018,.061)
    for s in [-1,1]:
        for z in [-4.734,3.647,5.052]:wheel(s,z)
        for start_z,end_z in [(-7.08,-5.328),(-4.129,3.043),(4.247,4.45),(5.661,7.211)]:
            n=6 if start_z==-4.129 else 1
            width=(end_z-start_z)/n
            for i in range(n):
                z=start_z+(i+.5)*width
                box('sapphire',1.201*s,-.491,z,.203,.806,width-.016,.04)
                box('coachblue',1.305*s,-.766,z,.022,.178,width-.019)
                if n>1:
                    box('rubber',1.31*s,-.269,z,.022,.081,.205,.01)
                    box('chrome',1.328*s,-.26,z,.017,.035,.153)
                    for k in [-1,1]:box('aluminium',1.312*s,-.119,z+k*.408,.017,.033,.119)
        box('recess',1.283*s,1.335,.164,.053,2.114,13.99,.025)
        for j in range(6):
            z=(j-2.5)*1.98
            for deck in [0,1]:
                y=.781+deck*1.115
                box('screen',1.317*s,y,z,.031,.918,1.925,.014)
                # Folds visible behind the smoked glazing.
                for k in [-1,1]:
                    for i in range(7):
                        a=z+k*(.866-i*.041)
                        box('drape' if i%2 else 'shade',1.336*s,y,a,.017,.801,.041,.007,rx=k*.039)
                box('cabinGlow',1.349*s,y+.412,z,.009,.015,1.735)
                box('curtainGlass',s*1.356,y,z,.012,.901,1.899)
        box('sapphire',s*1.338,1.354,0,.031,.194,11.894)
        box('honey',s*1.326,.255,.127,.017,.031,13.732)
        box('honey',s*1.321,2.428,.14,.023,.027,13.657)
        # Sweeping two-tone graphics below the glazing.
        for size,y,mat in [(.123,.045,'honey'),(.038,-.058,'ceramic')]:
            points=[]
            for j in range(129):
                z=-5.818+j*.099
                offset=.088*sin(z*.68)+.039*sin(1.284*z)
                points.extend([(s*1.324,y+offset+h,z) for h in [-size/2,size/2]])
            mesh(mat,points,[(i,i+1,i+3,i+2) for i in range(0,256,2)])
        for z in [-5.504,-3.922,-2.3,.2,2.871,5.925,6.926]:
            box('copper',s*1.322,-.689,z,.02,.039,.13,.009)
        for j in range(12):box('graphite',s*1.327,-.672+j*.046,6.458,.029,.022,1.007)
        # Kerb-side boarding door, driver's window on the right.
        window_y=.735 if s<0 else 1.171
        height=2.862 if s<0 else 2.033
        box('rubber',s*1.329,window_y,-6.456,.051,height,.966,.024)
        box('screen',s*1.361,window_y,-6.456,.022,height-.12,.851,.01)
        box('aluminium',s*1.382,window_y,-6.456,.014,.031,.864)
        if s<0:
            box('chrome',s*1.391,.433,-6.156,.025,.424,.037)
            box('aluminium',s*1.284,-.796,-6.441,.244,.069,.972)
        for y in [.45,1.58]:
            box('sapphire',s*1.309,y,6.554,.03,1.122,1.268)
        box('redlens',s*1.204,.761,7.331,.149,1.989,.11,.053)
        for i in range(3):box('port',s*1.211,.029+i*.218,7.393,.108,.131,.041,.018)
    box('sapphire',0,-.466,7.237,2.475,.946,.244,.09)
    box('screen',0,1.497,7.364,2.164,1.379,.051,.024)
    for i in range(11):box('recess',0,-.318+i*.063,7.387,1.934,.031,.041)
    box('honey',0,-.636,7.382,.577,.152,.066)
    finish('coach')

if __name__=='__main__':coach()
