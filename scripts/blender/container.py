from workshop import *
def container():
    part('MRDU_482104_7')
    for s in S:
        # Folded sheet panels with trapezoid ribs, solid header and lower sill
        points=[]
        for i in range(42):
            x=-5.88+i*.28
            points.extend([(x+dx,s*z)for dx,z in [(0,1.158),(.05,1.158),(.091,1.205),(.215,1.205),(.258,1.158)]])
        points.append((5.88,s*1.158))
        for j,(a,b) in enumerate(zip(points,points[1:])):
            poly(['d8370b','f0440e','ff5012','e7450b','d93808'][j%5],[(x,y,z) for (x,z),y in [(a,.095),(b,.095),(b,2.51),(a,2.51)]],[(0,1,2,3)] if s>0 else [(3,2,1,0)])
        for y in [.065,2.54]:
            box('ed410c',0,y,s*1.174,11.9,.115,.107)
            box('ae310f',0,y-.05,s*1.23,11.84,.012,.007)
            for x in [-5.38,5.38]:box('fee08e',x,y,1.231*s,.48,.05,.009)
        for e in S:
            box('f5470e',5.925*e,1.30,1.158*s,.15,2.49,.13)
            for y in [.078,2.522]:
                box('cf3910',e*5.922,y,s*1.147,.18,.155,.18)
                lathe(black,e*5.922,y,s*1.24,[(0,.043),(.008*s,.043)],12)
        box('a9320e',s*5.956,1.3,0,.09,2.58,2.29)
        box('fd4e10',5.999,1.3,.549*s,.059,2.37,1.074)
        for j in range(5):
            box('e2400e',6.034,.36+j*.47,.55*s,.044,.26,.97)
        for off in [.225,.838]:
            pipe(alloy,(6.11,.095,s*off),(6.11,2.514,s*off),.027,12)
            for y in [.14,.62,1.36,2.03,2.45]:
                box(steel,6.094,y,s*off,.102,.086,.104)
                box(alloy,6.149,y,s*off,.015,.047,.074)
            pipe(alloy,(6.15,.78,s*off),(6.15,.75,s*(off-.31)),.022)
            box(black,6.152,.75,s*(off-.165),.05,.11,.042)
        for y in [.24,.94,1.68,2.37]:
            box(alloy,6.075,y,s*1.062,.06,.094,.31)
            pipe(steel,(6.112,y-.086,s*1.16),(6.112,y+.086,s*1.16),.032)
        box('e14413',0,2.542+(.038*s),0,11.88,.034,2.32)
    for j in range(42):box('f2521c',j*.28-5.74,2.585,0,.142,.03,2.17)
    box(black,0,.045,0,11.88,.08,2.29)
    logo(-.77,1.31,1.212,6.75)
    text('MRDU 482104  7',4.39,2.16,1.215,1.86,.161)
    text('42G1',3.82,1.91,1.215,.71,.158)
    box(gold,4.91,1.51,1.214,.35,.35,.013)
    text('!',4.91,1.51,1.227,.055,.24,black)
    text('MAX GROSS   30 480 KG',4.3,.51,1.212,1.69,.094)
    text('TARE              3 760 KG',4.3,.362,1.212,1.69,.087)
    for x in [-5.54,5.43]:
        for j in range(5):box(black,x,2.26+j*.027,1.21,.224,.012,.013)
    finish()