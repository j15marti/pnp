from fractions import Fraction as F
a=F(29,50)
def comp(P1,P2):
    u1,r1,l1=P1; u2,r2,l2=P2
    u=max(u1,u2+r1)
    r=(a+u1-1+(l2+1)*(r1+r2))/(l2+2)
    return (u,r,l2+1)
nodes=[(F(0),2*a-1,1)]
parents=[None]
for p1,p2 in [(0,0),(1,0),(2,0),(2,2),(3,0),(3,3),(4,3),(6,5),(7,5),(8,9)]:
    nodes.append(comp(nodes[p1],nodes[p2])); parents.append((p1,p2))
claimed={0:(0,F(4,25),1),1:(F(4,25),F(11,150),2),2:(F(4,25),F(31,450),2),3:(F(4,25),F(89,1350),2),
 4:(F(103,450),F(23,600),3),5:(F(4,25),F(259,4050),2),6:(F(61,270),F(61,1800),3),7:(F(103,450),F(73,2400),3),
 8:(F(61,270),F(179,7200),3),9:(F(103,450),F(1987,86400),3),10:(F(203,800),F(-19,36000),4)}
for k,n in enumerate(nodes):
    ok = (n==claimed[k])
    print(k,parents[k],tuple(str(x) for x in n),"claimed",tuple(str(x) for x in claimed[k]),"MATCH" if ok else "MISMATCH")
# root conditions: R = 1 + r h, c*mu*s with c=1+ah, mu=1+uh, s=1-h
u,r,l=nodes[10]
# c*mu*s = (1+ah)(1+uh)(1-h) = 1 + (a+u-1)h + O(h^2)
print("root r =",r," c*mu*s first order =",a+u-1, "claimed -133/800 =",F(-133,800))
