"""Indian rail and bus rolling stock for Seatly, dimensions adapted to the viewer."""
from fleet import mesh, start, finish, beam, box, loft, palette, pi, sin, cos
from vehicles import wheels, coach
from vande import vande

palette.update({
    'saffron':('ffad03',.34,.19), 'maroon':('b0091d',.28,.19),
    'scarlet':('de1827',.23,.19),'violet':('843084',.32,.23),
    'jade':('058a43',.4,.12),'gold':('f8b84b',.22,.48),
    'linen':('e8e4d8',.42,.13)
})

def signals(z,x,y):
    for s in (-1,1):
        box('rubber',s*x,y,z,.45,.286,.095,.047)
        for k in (-1,1):
            beam('lamp' if k==1 else 'port',(s*x+k*.097,y,z),(s*x+k*.097,y,z-.063),.073,20)

def suburban(car):
    start()
    box('linen',0,.89,0,3.42,3.42,20.8,.245)
    box('aluminium',0,2.44,0,3.44,.58,20.72,.25)
    box('graphite',0,-.818,0,3.12,.37,20.84,.086)
    for z in (-8.43,-6.84,6.84,8.43):
        wheels(1.17,-.97,z,.43)
    for s in (-1,1):
        box('violet',1.71*s,-.063,0,.045,.841,20.4)
        box('violet',1.71*s,2.102,0,.047,.115,20.35)
        for z in (-9.35,-8.28,-5.58,-4.45,-3.32,-2.19,-1.06,1.06,2.19,3.32,4.45,5.58,8.28,9.35):
            box('graphite',1.718*s,1.27,z,.053,1.137,.91,.026)
            box('glass',1.75*s,1.27,z,.031,1.031,.833,.015)
            for j in range(9):
                box('aluminium',1.79*s,.824+j*.108,z,.026,.023,.858)
        for z in (-6.963,0,6.963):
            box('violet',1.74*s,.813,z,.061,2.551,1.746)
            box('rubber',1.778*s,.82,z,.02,2.446,1.584)
            box('graphite',1.797*s,.82,z,.02,2.35,1.28)
            for k in (-1,1):
                box('aluminium',1.824*s,.829,z+k*.648,.04,2.4,.044)
            box('aluminium',1.832*s,-.412,z,.206,.084,1.738)
        for i in range(6):
            box('graphite',s*1.32,-.889,-5+2*i,.49,.59,1.727,.045)
    for i in range(6):
        box('aluminium',0,2.79,-8.62+i*3.25,1.78,.297,2.12,.14)
        for j in range(9):
            box('graphite',0,2.953,-9.4+i*3.25+j*.183,1.51,.016,.08)
    if not car:
        box('saffron',0,1.097,-10.365,3.284,2.866,.39,.181)
        box('violet',0,-.416,-10.528,3.068,.185,.079,.035)
        box('graphite',0,-.787,-10.543,3.18,.42,.29)
        box('graphite',0,2.34,-10.606,.624,.31,.122,.059)
        for s in (-1,1):
            box('rubber',.775*s,1.372,-10.611,1.337,1.411,.126,.059)
            box('tint',.775*s,1.372,-10.68,1.235,1.302,.057,.028)
            beam('rubber',(.612*s,.695,-10.731),(1.117*s,1.526,-10.731),.026)
            beam('lamp',(.133*s,2.34,-10.61),(.133*s,2.34,-10.711),.109,24)
            beam('aluminium',(1.033*s,-.671,-10.56),(1.033*s,-.671,-10.974),.234,24)
            beam('rubber',(s*.838,2.475,-10.24),(s*.838,2.475,-10.722),.084)
        signals(-10.563,1.08,.31)
        for j in range(18):
            box('graphite',-1.36+.16*j,-1.122,-10.656,.061,.413,.113)
        box('aluminium',0,-1.309,-10.663,2.9,.067,.127)
    for s in (-1,1):
        beam('graphite',(.45*s,2.71,2.25),(.45*s,3.37,4),.053)
        beam('graphite',(.45*s,3.37,4),(.45*s,4.06,2.67),.05)
    box('graphite',0,4.06,2.67,2.45,.076,.13)
    finish('suburban-car' if car else 'suburban')

def sarige():
    start()
    box('scarlet',0,.691,0,2.591,3.036,11.72,.16)
    box('aluminium',0,.254,0,2.613,.711,11.738,.053)
    box('scarlet',0,2.208,0,2.636,.269,11.67,.124)
    box('glass',0,1.225,-5.86,2.528,1.75,.139,.068)
    box('rubber',0,1.243,-5.948,.049,1.68,.043)
    box('rubber',0,1.937,-5.94,2.457,.302,.043)
    box('scarlet',0,.17,-5.89,2.576,.43,.179,.063)
    box('rubber',0,-.14,-5.992,1.192,.506,.081)
    for j in range(7):
        box('chrome',0,-.362+j*.073,-6.044,1.16,.026,.027)
    box('maroon',0,-.578,-5.913,2.588,.352,.198,.05)
    box('saffron',0,-.565,-6.019,.515,.213,.02)
    signals(-5.938,.932,-.211)
    for z in (-3.636,3.613):
        wheels(1.211,-.666,z,.55)
    for s in (-1,1):
        box('saffron',s*1.311,.615,.013,.018,.039,11.5)
        box('saffron',s*1.311,-.08,.013,.018,.036,11.5)
        for i in range(11):
            z=-5.194+i*1.039
            box('rubber',s*1.307,1.367,z,.037,1.404,1.019,.017)
            box('tint',s*1.331,1.375,z,.025,1.271,.922)
            for j in (.899,1.09,1.296,1.758):
                box('aluminium',s*1.355,j,z,.026,.028,1.036)
        if s<0:
            for z in (-4.223,4.64):
                box('graphite',s*1.372,.73,z,.057,2.66,.96)
                box('glass',s*1.413,.817,z,.036,2.357,.834)
                box('chrome',s*1.435,.743,z,.03,2.586,.046)
        beam('rubber',(.527*s,.412,-5.991),(.978*s,1.276,-5.991),.024)
        beam('graphite',(1.238*s,1.842,-5.79),(1.512*s,1.843,-6.043),.025)
        box('rubber',s*1.51,1.56,-6.03,.19,.557,.095,.047)
        box('port',1.13*s,.12,5.864,.12,.65,.079,.037)
    finish('sarige')

if __name__=='__main__':
    suburban(False)
    suburban(True)
    sarige()
    vande()
    coach()
