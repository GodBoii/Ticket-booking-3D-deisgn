"""White and blue Vande Bharat chair-car set. Coordinates are metres above the coach floor."""
from fleet import beam, box, finish, loft, mesh, palette, start, strip, pi, cos, sin

palette.update({
    'indigo': ('143994',.26,.24), 'railblue':('1953be',.25,.27),
    'seal':('111926',.47,.19), 'windscreen':('10243a',.12,.52),
    'jade':('108449',.4,.1), 'wheel':('484946',.53,.65),
    'steel':('758291',.37,.63), 'redlight':('b51d18',.24,.17),
})
# Height, foremost point, half breadth, shoulder radius in plan.
sections=[
 (-.85,-12.14,1.28,.72),(-.78,-12.34,1.43,.77),(-.55,-12.51,1.56,.91),
 (-.26,-12.65,1.64,1.03),(.05,-12.72,1.68,1.13),(.34,-12.7,1.704,1.23),
 (.69,-12.6,1.716,1.34),(.98,-12.47,1.716,1.43),(1.15,-12.37,1.716,1.5),
 (1.5,-12.12,1.711,1.54),(1.98,-11.74,1.701,1.57),(2.25,-11.49,1.68,1.58),
 (2.4,-11.27,1.626,1.54),(2.55,-10.99,1.51,1.48),(2.66,-10.72,1.32,1.37),
 (2.72,-10.47,1.09,1.3),(2.75,-10.25,.77,1.16)]

def surface(y,a,offset=0):
    for lo,hi in zip(sections, sections[1:]):
        if y<=hi[0]:
            f=(y-lo[0])/(hi[0]-lo[0])
            z,w,r=[p+(q-p)*f for p,q in zip(lo[1:],hi[1:])]
            return ((w+offset)*sin(a),y,z+r-(r+offset)*cos(a))
    raise ValueError(y)

def front_panel(mat,rows,steps=36,offset=.014):
    points=[]
    faces=[]
    for y,left,right in rows:
        for j in range(steps+1):
            i=len(points)
            if j and i>steps:
                faces.append((i-steps-2,i-steps-1,i,i-1))
            points.append(surface(y,left+(right-left)*j/steps,offset))
    mesh(mat,points,faces)

def cab():
    # The windscreen, lamp surrounds and paint follow the same surface as the shell.
    for mat,inset,d in [('seal',0,.022),('windscreen',.048,.036)]:
        front_panel(mat,[(y,-a+inset,a-inset) for y,a in [
            (1.06+inset,.55),(1.1+inset,.7),(1.15+inset,.76),(1.5,.82),
            (1.98,.85),(2.25,.84),(2.32-inset,.79),(2.37-inset,.667)]],offset=d)
    for s in [-1,1]:
        front_panel('indigo',[(y,s*l,s*r) for y,l,r in [
            (-.78,0,1.571),(-.55,0,1.571),(-.51,.215,1.571),(-.44,.341,1.571),(-.26,.41,1.571),(.05,.494,1.571),
            (.34,.56,1.571),(.69,.667,1.571),(.98,.786,1.571),
            (1.15,.868,1.571),(1.5,.914,1.571),(1.98,.94,1.571),
            (2.25,.976,1.571),(2.4,1.07,1.571),(2.55,1.26,1.571)]],36,.028)
        front_panel('seal',[(y,s*a,s*b) for y,a,b in [
            (.32,.68,.78),(.38,.653,.916),(.53,.686,1.048),(.69,.72,1.149),
            (.91,.827,1.24),(.96,.924,1.177)]],18,.038)
        for a,y,r,mat in [(.802,.544,.103,'lamp'),(.977,.745,.069,'lamp'),(1.094,.838,.045,'redlight')]:
            for col,rad,u,v in [('chrome',r+.027,.04,.074),('rubber',r+.012,.074,.081),(mat,r,.081,.089)]:
                beam(col,surface(y,s*a,u),surface(y,s*a,v),rad,24)
        for j in range(10):
            a=.69+.039*j
            beam('ceramic',surface(.39+.041*j,s*a,.051),surface(.431+.041*j,s*(a+.039),.051),.014,8)
        for a,b in [((1.078,s*.51),(1.46,s*.272)),((1.46,s*.272),(1.94,s*.17)),
                    ((1.18,s*.347),(2.14,s*.112))]:
            beam('rubber',surface(*a,.071),surface(*b,.075),.021)
        # Streamlined side sweep into the cant rail.
        for j in range(3,13):
            points=[]
            for y,z,w,r in sections[j:j+2]:
                end=-8.15-(2.25-y)*1.05
                points.extend([(s*(w+.012),y,z+r),(s*(w+.012),y,end)])
            mesh('indigo',points,[(0,1,3,2)])
        box('seal',s*1.717,1.553,-9.32,.044,.836,1.29,.02)
        box('windscreen',s*1.742,1.55,-9.32,.021,.739,1.181,.01)
        box('steel',s*1.755,1.55,-9.12,.021,.731,.039)
        for y in [-.46,-.28]:
            box('graphite',s*1.6,y,-9.38,.1,.08,1.23,.035)
    for j,mat in enumerate(['copper','ceramic','jade']):
        y=.93-j*.064
        front_panel(mat,[(y-.066,-.145,.145),(y,-.145,.145)],14,.03)
    beam('indigo',(0,.866,-12.576),(0,.866,-12.595),.027,20)
    box('seal',0,2.483,-11.165,.726,.212,.245,.091,rx=.74)
    for x in [-.127,.127]:
        beam('lamp',(x,2.497,-11.253),(x,2.522,-11.321),.068,24)
    box('indigo',0,-.604,-12.458,2.13,.238,.25,.105,rx=-.38)
    box('seal',0,-.621,-12.596,1.19,.195,.065,.031)
    for i in range(4):
        box('steel',0,-.689+i*.042,-12.632,1.04,.009,.012)
    for s in [-1,1]:
        for i in range(12):
            y=-.4+i*.072
            beam('steel',surface(y,.389*s,.021),surface(y+.072,.389*s,.021),.009,6)

def bogie(z):
    for dz in [-1.26,1.26]:
        k=z+dz
        beam('wheel',(-1.05,-.884,k),(1.05,-.884,k),.104,18)
        for s in [-1,1]:
            for r,w,mat in [(.46,.93,'wheel'),(.399,.943,'steel'),(.331,.957,'graphite'),(.17,1.136,'wheel')]:
                beam(mat,(s*.794,-.884,k),(s*w,-.884,k),r,32)
            box('graphite',s*1.091,-.879,k,.236,.285,.388,.045)
            beam('steel',(s*1.206,-.884,k),(s*1.237,-.884,k),.104,16)
            for i in range(6):
                beam('wheel',(s*1.052,-.712+i*.047,k),(s*1.052,-.684+i*.047,k),.127,12)
    for s in [-1,1]:
        box('wheel',s*1.08,-.769,z,.196,.258,2.3,.06)
        beam('rubber',(s*1.034,-.755,z),(s*1.034,-.475,z),.325,24)
        beam('steel',(s*1.172,-.912,z-.839),(s*1.172,-.51,z-.446),.045)

def coach(cab_end):
    start()
    rings=[]
    for y,z,w,r in sections:
        if y<-.26: continue
        nose=[surface(y,pi*(j/64-.5)) for j in range(65)] if cab_end else [(-w,y,-10.38),(w,y,-10.38)]
        rings.append(nose+[(w,y,10.38),(-w,y,10.38)])
    strip('ceramic',rings)
    if cab_end:
        # Tapered fairing below the cab only, leaving the bogies exposed.
        strip('ceramic',[[surface(y,pi*(j/64-.5)) for j in range(65)]+[(w,y,-9.7),(-w,y,-9.7)] for y,z,w,r in sections[:4]])
        cab()
    for z in [-7.26,7.26]: bogie(z)
    box('graphite',0,-.378,0,3.03,.259,20.66,.073)
    for i in range(7):
        z=-4.37+i*1.439
        box('wheel',0,-.714,z,2.68,.569,1.364,.059)
        for s in [-1,1]:
            box('steel',s*1.363,-.713,z,.065,.516,1.304,.031)
            for j in range(5):
                box('graphite',s*1.402,-.84+j*.06,z,.019,.023,.78)
    for s in [-1,1]:
        first=-7.82 if cab_end else -10.375
        middle=(10.375+first)/2
        for y,h,x,mat in [(2.245,.263,1.664,'indigo'),(1.32,1.114,1.697,'seal'),(.65,.216,1.709,'railblue'),(.465,.045,1.706,'indigo'),(-.191,.145,1.649,'indigo')]:
            box(mat,s*x,y,middle,.079,h,10.375-first,.019)
        for i in range(12):
            z=(i-5.5)*1.22
            box('steel',s*1.738,1.33,z,.018,.92,1.127,.008)
            box('windscreen',s*1.751,1.33,z,.021,.895,1.101,.01)
        for z in ([-7.97,8.61] if cab_end else [-8.61,8.61]):
            box('rubber',s*1.748,.927,z,.087,2.281,1.102,.043)
            box('indigo',s*1.784,.932,z,.052,2.212,1.04,.024)
            box('seal',s*1.82,1.343,z,.043,.941,.542,.02)
            box('windscreen',s*1.848,1.343,z,.021,.866,.475,.01)
            box('aluminium',s*1.735,-.229,z,.258,.074,1.203,.019)
            for j in range(3):
                box('steel',s*1.592,-.354-.163*j,z,.24,.046,1.053)
            beam('jade',(s*1.813,.861,z+.39),(s*1.84,.861,z+.39),.044,16)
    for z in [-5.82,5.82]:
        box('steel',0,2.774,z,1.86,.236,3.461,.112)
        for i in range(19):
            box('graphite',0,2.899,z-1.374+i*.151,1.447,.016,.078)
    if not cab_end:
        for s in [-1,1]:
            beam('graphite',(s*.48,2.8,-1.6),(s*.48,3.49,.55),.05)
            beam('graphite',(s*.48,3.49,.55),(s*.48,4.156,-.96),.042)
        box('steel',0,4.172,-.96,2.13,.051,.155)
    for i in range(6):
        box('rubber' if i%2 else 'graphite',0,1.057,10.41+i*.072,2.946,3.083,.074,.034)
    finish('vande' if cab_end else 'vande-coach')

def vande():
    coach(True)
    coach(False)

if __name__=='__main__': vande()
