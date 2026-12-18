from workshop import *
def ship():
    part('Feeder')
    # Half breadth table sampled from immersed keel to flared foredeck
    stations=[(-53,5.6),(-51,7.1),(-45,7.85),(-37,8),(28,8),(35,7.95),(41,7.71),(46,6.81),(50,5.57),(54,3.72),(57,1.51),(58.2,.059)]
    def station(x,w,y):
        flare=max(0,(x-32)/26)
        stern=max(0,(-x-41)/12)
        return x-(4-y)*(.53*flare-.27*stern),y+max(0,(y+2)/6)*flare**2*1.98,w*max(.65,1-(4-y)*(.002+.053*flare+.029*stern))
    for c,a,b in [('932d20',-6,-1.21),('272e37',-1.21,-.63),('142639',-.63,3.65),('cfdbdf',3.65,4)]:
        rings=[]
        for x,w in stations:
            l,h=station(x,w,a),station(x,w,b)
            rings.append([l,h,(h[0],h[1],-h[2]),(l[0],l[1],-l[2])])
        loft(c,rings)
    for s in S:
        for k in range(len(stations)-1):
            a,b=[Vector(station(x,w,4))for x,w in stations[k:k+2]]
            a.z*=s;b.z*=s
            for y in [.53,1]:
                offset=Vector((0,y,0))
                pipe(pearl,a+offset,b+offset,.035,5)
            n=math.ceil((b-a).length/2.4)
            for j in range(n):
                p=a.lerp(b,j/n);pipe(pearl,p,p+Vector((0,1,0)),.041,5)
        for x in [-39,-32,-19,-6,6,19,32]:
            for j in range(6):box('7a8790',x,.23*j-1,s*8,.32,.063,.025)
        for x in [-35,-19,-5,7,22,31]:
            box(black,x,3.27,s*8,1,.34,.053)
        box(steel,-42,6.09,s*6.19,2.67,.25,1.94)
        lathe('de5818',-42,6.781,s*6.24,[(-.61,.52),(.61,.52)],16)
    for s in S:
        # Mooring winches and access ladders forward of the accommodation block
        for j in range(3):
            lathe(steel,-35.8,4.987,s*(3.68+j*.65),[(-.25,.59),(-.21,.59),(-.2,.384),(.2,.384),(.21,.59),(.25,.59)],12)
        for x in [-37.48,-34.09]:
            box(navy,x,4.46,s*4.25,.47,.96,3.6)
        for j in range(9):
            box(steel,-39.13+j*.23,6.4-j*.25,s*6.31,.25,.118,1.28)
        pipe(white,(-39.13,7.38,s*6.96),(-37.19,5.34,s*6.96),.048)
    logo(-3,1.47,8.042,18.62)
    text('M E R I D I A N   /   0 7',-29,2.55,8.034,7.16,.482)
    # Bridge and accommodation block, exterior galleries
    box(pearl,-43,8.42,0,6.71,8.84,10.69)
    for j in range(4):
        y=5.23+j*1.985
        box('b6c6ce',-43,y-.79,0,7.126,.157,11.56)
        for i in range(5):box(glass,-45.52+i*1.27,y,0,.702,.702,10.765)
        for i in range(7):box(glass,-39.592,y,1.42*i-4.29,.126,.672,.93)
        for s in S:
            pipe(white,(-46.6,y,s*5.74),(-39.47,y,s*5.74),.049)
            for i in range(6):pipe(steel,(-46.4+1.32*i,y-.79,s*5.74),(-46.4+1.32*i,y,s*5.74),.039)
    shell(white,[(11.89,-46.71,-39.32,6.01,.15),(12.84,-47,-38.72,7.36,.29)])
    shell(glass,[(12.84,-46.89,-38.87,7.27,.28),(14.062,-46.99,-38.52,7.32,.27)])
    for j in range(-8,9):
        pipe(white,(-38.852,12.821,.84*j),(-38.479,14.021,.84*j),.052)
    for j in range(8):box(white,-46.5+j,13.45,0,.076,1.29,14.68)
    box(white,-42.74,14.14,0,8.96,.22,15.21)
    shell(navy,[(4,-51,-47,2.31,.19),(12.79,-51.41,-48.19,1.738,.32)])
    box(safety,-49.7,11.38,0,3.46,.76,3.751)
    for j in range(-1,2):pipe(steel,(-50,12,j),(-50.44,14,j),.364,14)
    # Navigation array and forward rig
    for x,y,h in [(-43,14.24,4.09),(51,5.18,5.72)]:
        pipe(white,(x,y,0),(x,y+h,0),.162)
        for i in range(3):
            z=2.7-i*.69
            box(pearl,x,y+h-1-i*.97,0,.21,.144,z*2)
            for s in S:pipe(steel,(x,y+h-1-i*.97,z*s),(x,y+h-.38-i*.97,z*s),.048)
    for s in S:
        for x in [43,46,48]:
            pipe(navy,(x,4,s*2.91),(x,5.89,s*2.91),.541,16)
            pipe(steel,(x,5.48,s*2.91),(x,5.67,s*2.91),.651,16)
    for j in range(-3,4):
        box(steel,j*12.45,3.94,0,12.319,.119,13.76)
    finish()