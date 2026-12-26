"""Non-AC Mumbai suburban EMU. Positive Z runs from the cab to the gangway."""
from fleet import start, finish, box, beam, loft, strip, palette, pi, cos, sin
from vande import bogie

palette.update({
    'enamel':('e6e2d5',.39,.17),'yellow':('f9ad12',.32,.16),
    'plum':('8b236e',.36,.19),'berry':('a53684',.37,.17),
    'inox':('acb2b2',.34,.78),'spring':('4b4945',.63,.53),
    'saloon':('88959c',.49,.32),'bluevinyl':('315778',.58,.03),
    'visor':('142833',.13,.34),'maroonLamp':('bc1c1e',.24,.14)
})

def lens(x,y,z,r,lit):
    for mat,depth,scale in [('seal',.032,1.28),('inox',.045,1.12),('rubber',.058,1),('lamp' if lit else 'maroonLamp',.07,.82)]:
        beam(mat,(x,y,z),(x,y,z-depth),r*scale,28)

def cab():
    # Vertical, radiused driving end and the rubber seal under the rain gutter.
    box('yellow',0,1.051,-10.225,3.405,2.958,.59,.228)
    box('plum',0,-.303,-10.516,3.132,.201,.056,.022)
    box('seal',0,2.423,-10.512,2.988,.037,.08,.015)
    box('steel',0,2.466,-10.487,3.185,.043,.167,.017)
    box('seal',0,2.19,-10.546,1.928,.387,.086,.038)
    box('steel',0,2.706,-10.23,.669,.373,.594,.136)
    box('rubber',0,2.706,-10.529,.538,.268,.071,.031)
    for s in (-1,1):
        x=.768*s
        lens(s*.123,2.708,-10.563,.093,True)
        # Gasket, glazing, demister bevel, wiper arm and twin blade linkage.
        box('seal',x,1.319,-10.544,1.374,1.238,.118,.058)
        box('visor',x,1.323,-10.606,1.278,1.129,.04,.019)
        box('steel',x,1.977,-10.568,1.425,.035,.147,.015)
        for dx in [0,.033]:
            beam('rubber',(x+s*(.301+dx),.676,-10.66),(x+s*(.018+dx),1.288,-10.677),.012)
        beam('seal',(x+s*.218,.901,-10.698),(x-s*.18,1.692,-10.698),.019)
        beam('steel',(x+s*.318,.676,-10.581),(x+s*.318,.676,-10.696),.049,20)
        box('yellow',x,.372,-10.548,1.371,.436,.077,.035)
        box('seal',1.119*s,.159,-10.565,.584,.252,.081,.033)
        lens(1.241*s,.159,-10.599,.089,True)
        lens(.999*s,.159,-10.599,.075,False)
        for h in [.812,1.74]:
            beam('inox',(1.514*s,h,-10.426),(1.535*s,h,-10.611),.021)
        beam('inox',(1.535*s,.812,-10.611),(1.535*s,1.74,-10.611),.021)
        for j in range(5):
            box('spring',s*.736,-.027+j*.039,-10.567,.235,.018,.031)
        for j in range(2):
            y=2.582+j*.136
            loft('graphite',[(-10.653,y,.098,.098),(-10.616,y,.094,.094),(-10.505,y,.043,.043),(-10.188,y,.039,.039)],x=s*.962,n=24)
            beam('rubber',(s*.962,y,-10.663),(s*.962,y,-10.65),.081,20)
        # Buffers, pneumatic lines, isolation cocks.
        for r,start_z,end_z,mat in [(.207,-10.374,-10.617,'wheel'),(.137,-10.613,-10.911,'steel'),(.227,-10.908,-10.977,'graphite'),(.201,-10.977,-10.99,'wheel')]:
            beam(mat,(s*.948,-.679,start_z),(s*.948,-.679,end_z),r,32)
        for j in range(12):
            def hose(i):
                return (s*(.365+.202*i/12),-.593-.47*sin(i*pi/12),-10.728-.174*sin(i*pi/12))
            beam('rubber',hose(j),hose(j+1),.033)
        box('redlight',.386*s,-.568,-10.75,.113,.062,.136,.012)
    box('wheel',0,-.615,-10.426,3.185,.358,.381,.041)
    box('rubber',0,-.654,-10.671,.61,.398,.254,.029)
    box('wheel',0,-.683,-10.901,.354,.278,.574,.057)
    box('spring',.065,-.669,-11.192,.39,.257,.213,.055)
    for j in range(29):
        x=(j-14)*.098
        beam('wheel',(x,-.79,-10.552),(x,-1.241,-10.804),.022,8)
    for y,z in [(-.862,-10.602),(-1.242,-10.799)]:
        box('graphite',0,y,z,2.945,.053,.056)
    box('seal',0,.318,-10.553,1.14,.328,.054,.02)
    for s in [-1,1]:
        box('yellow',s*1.697,1.041,-9.561,.09,2.812,1.288,.044)
        box('seal',s*1.75,1.344,-9.533,.038,1.012,.889,.018)
        box('visor',s*1.779,1.344,-9.533,.019,.939,.815)
        box('inox',s*1.791,1.344,-9.533,.012,.937,.031)

def side(s,car):
    x=s*1.688
    # Separate piers leave clear openings through both sides of the coach.
    for z,d in [(-9.682,1.318),(9.682,1.318),(-4.875,4.911),(0,2.16),(4.875,4.911)]:
        if z<-9 and not car: continue
        count=4 if d>4 else 2 if d>2 else 1
        box('enamel',x,.227,z,.114,1.036,d)
        box('plum',s*1.749,.123,z,.019,.798,d)
        box('berry',s*1.751,.568,z,.024,.043,d)
        box('enamel',x,2.025,z,.116,.47,d)
        box('plum',s*1.75,2.079,z,.021,.095,d)
        step=d/count
        for i in range(count):
            a=z-d/2+(i+.5)*step
            for k in (-1,1):
                box('enamel',x,1.266,a+k*(step/2-.059),.112,1.044,.119)
                box('inox',s*1.75,1.264,a+k*(step/2-.124),.049,1.049,.035)
                box('seal',s*1.735,1.264+k*.502,a,.051,.04,step-.21)
            for j in range(8):
                box('inox',s*1.753,.819+j*.108,a,.023,.022,step-.242)
            for j in range(4):
                box('steel',s*1.716,1.636+j*.043,a,.075,.025,step-.223,rx=.0,rz=.25*s)
            for y in [.646,1.89]:
                box('inox',s*1.751,y,a,.019,.021,step-.058)
    for z,w in [(-8.176,1.695),(-1.75,1.341),(1.75,1.341),(8.176,1.695)]:
        box('seal',x,2.161,z,.133,.232,w)
        box('inox',x,-.015,z,.268,.071,w)
        for k in [-1,1]:
            zz=z+k*(w/2-.045)
            box('steel',x,1.043,zz,.176,2.161,.087)
            beam('inox',(s*1.813,.313,zz),(s*1.813,1.93,zz),.022,12)
            for y in [.313,1.93]:
                beam('inox',(s*1.683,y,zz),(s*1.813,y,zz),.023)
            box('steel',s*1.59,-.232,zz,.073,.47,.054)
        for j in range(2):
            box('inox',s*(1.676-.052*j),-.188-j*.21,z,.215,.041,w)
    for z in [-6.23,-3.5,0,3.5,6.23]:
        box('bluevinyl',s*1.024,.423,z+.56,1.178,.117,.419,.047)
        box('bluevinyl',s*1.024,.753,z+.751,1.178,.651,.084,.04)
        for j in range(6):
            beam('inox',(s*(.79+.114*j),1.909,z-.959),(s*(.79+.114*j),1.909,z+.959),.017,8)
        beam('inox',(s*.451,.013,z+.951),(s*.451,2.241,z+.951),.021)
    for j in range(8):
        z=-4.52+j*1.29
        box('graphite',1.168*s,-.699,z,.618,.544,1.219,.043)
        box('spring',1.487*s,-.681,z,.027,.456,1.147)
        for i in range(7): box('seal',1.507*s,-.842+i*.052,z,.027,.024,.817)
    box('inox',s*1.677,2.282,0,.168,.065,20.725)

def suburban(car):
    start()
    box('graphite',0,-.236,0,3.284,.352,20.691,.047)
    box('saloon',0,-.038,0,3.385,.076,20.681)
    box('enamel',0,1.092,10.312,3.357,2.256,.116)
    box('rubber',0,1.082,10.559,1.38,2.298,.472,.071)
    if car: box('enamel',0,1.092,-10.311,3.357,2.256,.103)
    else:
        box('saloon',0,1.093,-8.993,3.358,2.297,.117)
        cab()
    for z in [-7.14,7.14]: bogie(z)
    roof=[(1.749*cos(i*pi/48),2.264+.487*sin(i*pi/48)**.65) for i in range(49)]
    strip('inox',[[(x,y,z) for x,y in roof] for z in [-10.374,-10.301,10.301,10.373]])
    for s in [-1,1]:
        side(s,car)
        for j in range(6):
            a=(j+1)*.182
            x=s*1.749*cos(a)
            y=2.264+.487*sin(a)**.65
            box('steel',x,y,0,.031,.034,20.614)
    for j in range(6):
        z=-8.465+3.402*j
        box('steel',0,2.784,z,1.257,.252,1.478,.107)
        for i in range(10):
            box('seal',0,2.915,z-.564+i*.122,1.014,.019,.044)
    for s in [-1,1]:
        for z in [1.18,3.84]:
            for j in range(6):
                beam('spring',(s*.517,2.738+j*.037,z),(s*.517,2.759+j*.037,z),.089,12)
        beam('graphite',(s*.517,2.957,1.18),(s*.517,3.541,3.735),.042)
        beam('graphite',(s*.517,3.541,3.735),(s*.517,4.118,2.151),.034)
        beam('steel',(s*.517,2.957,3.84),(s*.517,3.442,3.028),.023)
    for z in [2.066,2.236]:
        box('graphite',0,4.149,z,2.097,.061,.062)
    finish('suburban-car' if car else 'suburban')

if __name__=='__main__':
    suburban(False)
    suburban(True)
