"""MSRTC studies. Build all five from the project root with Blender's bpy."""
from math import sin,cos,pi
from fleet import start,finish,box,beam,mesh,palette
from sleeper import wheel

palette.update({
    'stred':('da1c22',.32,.16),'stcream':('f5dfaf',.43,.1),
    'evred':('f1161b',.25,.18),'leaf':('24b439',.38,.14),
    'skyblue':('35aedf',.29,.22),'cobalt':('16488f',.28,.23),
    'alloy':('8a929b',.44,.63),'onyx':('111720',.19,.31),
    'fleetGlass':('152e42',.11,.45),'seatblue':('23599a',.63,.02),
    'buswhite':('f2f0e7',.38,.09),'rack':('69737c',.4,.74)
})
coaches={
    'lal-pari':('stred','stcream'),
    'parivartan':('stred','stred'),
    'shivshahi':('buswhite','onyx'),
    'shivneri':('skyblue','onyx'),
    'electric':('evred','onyx')
}

def stripe(s,mat,z0,z1,skew,y0,y1,d):
    x=s*(1.319+d)
    mesh(mat,[(x,y0,z0),(x,y0,z1),(x,y1,z1-skew),(x,y1,z0-skew)],[(0,1,2,3)],False)

def face(name,body,cap):
    classic=name in ('lal-pari','parivartan')
    electric=name=='electric'
    # Distinct split-screen ST cab, electric bus and raked intercity windshield.
    z=-5.99
    box(body,0,-.221,-5.898,2.548,1.26,.271,.112)
    box(cap,0,1.221,-5.831,2.536,2.129,.297,.138)
    box('onyx',0,1.222,z,2.422,1.883,.183,.082,rx=0 if classic else .081)
    box('fleetGlass',0,1.127,z-.099,2.303,1.499,.059,.029,rx=0 if classic else .081)
    if classic:
        box('alloy',0,1.118,-6.138,.059,1.542,.052)
        box(cap,0,2.077,-6.011,2.487,.42,.217,.075)
    else:
        box('onyx',0,1.986,-6.017,2.373,.427,.099,.046)
        box(body,0,.22,-6.044,2.417,.286,.259,.104)
    box('rubber',0,2.045,-6.123,1.916,.29,.063,.026)
    box('rubber',0,-.694,-6.025,2.522,.237,.198,.073)
    box('honey' if not electric else 'jadeEv',0,-.637,-6.135,.606,.159,.04)
    box('recess',0,-.251,-6.057,1.286,.456,.131,.043)
    for j in range(6):
        box('chrome' if j%2==0 else 'alloy',0,-.421+j*.064,-6.134,1.25-.022*j,.018,.024)
    if electric:
        box('buswhite',0,.119,-6.168,2.404,.306,.037,.016)
    if name=='shivneri':
        box('chrome',0,.132,-6.182,2.326,.032,.024)
        box('buswhite',0,-.588,-6.064,2.471,.138,.088)
    for s in (-1,1):
        x=.948*s
        for j in range(2):
            beam('rubber',((.17+j*.038)*s,.386,-6.221),((.61+j*.028)*s,1.005,-6.191),.013)
        beam('rubber',(s*.405,.623,-6.232),(s*.874,1.468,-6.171),.022)
        box('onyx',x,-.267,-6.059,.527,.317,.155,.062,rz=0 if classic else .14*s)
        for j in range(2):
            a=x+s*(j-.5)*.198
            h=-.269+(.025*j if not classic else 0)
            for m,r,d in [('chrome',.09,.142),('graphite',.075,.149),('lamp',.054,.159)]:
                beam(m,(a,h,-6.103),(a,h,-6-d),r,24)
        if not classic:beam('lamp',(.746*s,-.389,-6.162),(1.176*s,-.317,-6.162),.015)
        box('copper',1.15*s,-.034,-6.057,.168,.059,.057,.022)
        for y in [.092,2.218]:box('lamp',s*1.127,y,-5.994,.097,.043,.05)
        beam('rubber',(s*1.155,1.947,-5.817),(s*1.523,1.867,-6.243),.03 if classic else .052)
        beam('rubber',(s*1.523,1.867,-6.243),(s*1.527,1.429,-6.345),.032)
        box('rubber' if classic else body,s*1.524,1.342,-6.319,.212,.517,.158,.066)
        box('chrome',s*1.524,1.342,-6.23,.17,.466,.022)
        if classic:
            box('alloy',s*.973,-.678,-6.144,.218,.21,.097,.022)
            for j in range(3):box('rack',s*.949,.57+.318*j,-6.201,1.078,.013,.017)

def build(name):
    start()
    body,cap=coaches[name]
    classic=name in ('lal-pari','parivartan')
    electric=name=='electric'
    roof='stcream' if classic else 'buswhite'
    box('graphite',0,-.48,0,1.716,.73,11.81,.072)
    box(body,0,.225,0,2.588,.718,11.869,.09)
    box(cap,0,2.065,0,2.593,.432,11.873,.094)
    box(roof,0,2.294,0,2.537,.211,11.687,.103)
    box(body,0,.69,5.85,2.56,3.04,.26,.12)
    box('onyx',0,1.3,5.981,2.176,1.034,.058,.027)
    box('fleetGlass',0,1.3,6.015,2.052,.925,.025,.012)
    box('rubber',0,-.749,5.926,2.534,.196,.187,.06)
    face(name,body,cap)
    for s in [-1,1]:
        for z in [-3.696,3.438]:wheel(s,z)
        for a,b,n in [(-5.865,-4.301,1),(-3.091,2.833,5),(4.043,5.934,2)]:
            for i in range(n):
                z=a+(i+.5)*(b-a)/n
                box(body,1.207*s,-.424,z,.2,.876,(b-a)/n-.009,.034)
                if n>1:
                    box('rubber',1.312*s,-.211,z,.013,.057,.173)
                    box('alloy',1.318*s,-.202,z,.015,.026,.137)
        for j in range(11):
            z=(j-5)*.814
            if classic:box(cap,s*1.252,1.276,z,.109,1.621,.816)
            if classic:box('rubber',s*1.307,1.299,z,.029,1.318,.763,.014)
            if classic:
                box('alloy',s*1.323,1.303,z,.024,1.233,.706)
                box('fleetGlass',s*1.339,1.299,z,.01,1.168,.647)
                for h in [.881,1.076,1.262,1.706]:
                    box('alloy',s*1.362,h,z,.026,.024,.715)
                box('alloy',s*1.356,1.287,z,.025,1.18,.023)
            else:
                box('onyx',s*1.303,1.249,z-.394,.049,1.493,.04)
                box('onyx',s*1.296,.599,z,.073,.145,.815)
                box('coachPane',s*1.335,1.304,z,.019,1.334,.784)
                box('seatblue',s*.974,.847,z+.213,.457,1.084,.123,.057,rx=.12)
                box('trim',s*.972,1.391,z+.287,.413,.181,.127,.06)
                box('lamp',s*.915,1.933,z,.053,.025,.55)
        box('onyx' if not classic else cap,s*1.251,1.332,5.187,.111,1.633,1.467)
        box('fleetGlass',s*1.323,1.306,5.134,.022,1.325,1.215)
        box(body,s*1.253,1.256,-5.142,.115,1.897,1.341)
        box('rubber',s*1.322,1.311,-5.151,.057,1.359,1.154,.026)
        box('fleetGlass',s*1.356,1.311,-5.151,.024,1.239,1.023)
        if s<0:
            box('rubber',s*1.349,.696,-5.182,.073,2.847,1.142,.033)
            for k in [-1,1]:
                z=-5.182+k*.265
                box(body,s*1.394,.697,z,.028,2.756,.509)
                box('fleetGlass',s*1.414,1.239,z,.022,1.404,.439)
                box('onyx',s*1.414,-.217,z,.019,.635,.415)
            box('alloy',s*1.272,-.751,-5.18,.252,.067,1.164)
        if electric:
            stripe(s,'buswhite',-1.042,2.687,.954,-.818,.514,.012)
            for a in [-.932,2.31]:stripe(s,'leaf',a,a+.222,.954,-.818,.514,.019)
            box('honey',s*1.343,.515,0,.019,.031,11.649)
        elif classic:
            box('honey',s*1.323,.507,0,.018,.052,11.724)
            for a,b in [(-5.84,-4.31),(-3.08,2.82),(4.05,5.84)]:
                box('honey',s*1.323,-.617,(a+b)/2,.018,.052,b-a)
            if name=='parivartan':stripe(s,'cobalt',-2.42,2.733,.578,-.496,-.243,.022)
            for i in range(13):
                box('alloy',s*1.309,.063,-4.256+i*.691,.011,.761,.014)
        else:
            stripe(s,'stred' if name=='shivshahi' else 'buswhite',-1.786,2.79,1.21,-.807,.127,.016)
            stripe(s,'maroonBus' if name=='shivshahi' else 'cobalt',-.53,2.798,1.104,-.811,-.366,.024)
            box('honey',s*1.324,.535,0,.013,.031,11.62)
        for z in [-5.71,-2.882,0,2.722,5.754]:
            box('copper',s*1.337,-.673,z,.021,.041,.163)
        box('redlens',s*1.123,.068,5.987,.154,.889,.085,.04)
        for h in [-.252,.039,.339]:box('port',s*1.121,h,6.044,.113,.159,.051,.022)
        for i in range(8):box('graphite',s*1.328,-.632+i*.066,5.366,.017,.021,.702)
        if classic:
            for y in [2.449,2.634]:beam('rack',(s*1.046,y,1.069),(s*1.046,y,5.578),.024)
            for i in range(9):beam('rack',(s*1.046,2.352,1.069+i*.559),(s*1.046,2.645,1.069+i*.559),.023)
    if name=='shivneri':
        for s in [-1,1]:
            box('skyblue',s*1.267,.106,-5.214,.151,.261,1.289,.041)
            beam('skyblue',(s*1.201,2.066,-5.722),(s*1.556,1.917,-6.215),.067)
            box('skyblue',s*1.518,1.434,-6.388,.226,.522,.109,.047)
    if classic:
        for i in range(19):beam('rack',(-1.03,2.44,1.069+.244*i),(1.03,2.44,1.069+.244*i),.02)
        for x in [-.913,-.473]:beam('rack',(x,-.543,6.112),(x,2.548,6.112),.026)
        for j in range(11):beam('rack',(-.913,-.512+.291*j,6.112),(-.473,-.512+.291*j,6.112),.021)
    else:
        for z,d in ([(-.869,3.01),(2.735,2.774),(4.942,1.356)] if electric else [(.211,4.03)]):
            box(body if electric else roof,0,2.493,z,2.036,.347,d,.114)
            for j in range(10):box('graphite',0,2.673,z+d*(j/12-.365),1.348,.019,.053)
    finish(name)

palette.update({'coachPane':('142439',.12,.25),'jadeEv':('008c4d',.38,.12),'maroonBus':('88232d',.37,.12)})
if __name__=='__main__':
    for name in coaches:build(name)
