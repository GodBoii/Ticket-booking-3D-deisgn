"""Indian rail and bus rolling stock for Seatly, dimensions adapted to the viewer."""
from fleet import mesh, start, finish, beam, box, loft, palette, pi, sin, cos
from vehicles import wheels, coach
from vande import vande
from suburban import suburban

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
