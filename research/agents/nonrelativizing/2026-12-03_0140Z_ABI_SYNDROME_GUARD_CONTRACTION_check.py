from random import Random
R=Random(20261203)
def parity(v): return v.bit_count()&1
def solve(rows,t):
    piv={}
    for a,b in rows:
        while a:
            j=a.bit_length()-1
            if j in piv:
                c,d=piv[j];a^=c;b^=d
            else:piv[j]=(a,b);break
        if not a and b:return None
    def lift(y,hom):
        for j,(a,b) in sorted(piv.items()):
            if parity(a&y) != (0 if hom else b): y^=1<<j
        return y
    return lift(0,False),[lift(1<<j,True) for j in range(t) if j not in piv]
def quad(q,x):return sum((x&m)==m for m in q)%2
def active(g,x):return all(parity(a&x)==b for a,b in g)
def source(bank,x):return next(quad(q,x) for g,q in bank if active(g,x))
def independent(rows):
    p={};out=[]
    for v in rows:
        a=v
        while a:
            j=a.bit_length()-1
            if j in p:a^=p[j]
            else:p[j]=a;out.append(v);break
    return out
def projection(bank,f,t,x,desired):
    basis=independent(a>>f for g,q in bank if len(g)>1 for a,b in g)
    mask=(1<<f)-1
    for s in range(1<<len(basis)):
        rows=[(a,(s>>i)&1) for i,a in enumerate(basis)]
        base=solve(rows,t);assert base is not None
        y0=base[0]
        for g,q in bank:
            if len(g)>1:
                if not active(g,x|(y0<<f)):continue
                hit=rows
            elif len(g)==1:
                a,b=g[0];c=b^parity(a&mask&x);hit=rows+[(a>>f,c)]
            else:hit=rows
            sol=solve(hit,t)
            if sol is not None:
                y,V=sol;vals=[y]+[y^v for v in V]+[y^v^w for i,v in enumerate(V) for w in V[:i]]
                if any(quad(q,x|(v<<f))==desired for v in vals):return True
            if len(g)!=1:break
            rows=rows+[(a>>f,c^1)]
    return False
def main():
    checks=0; cases=0
    for _ in range(2000):
        f=R.randrange(0,5);t=R.randrange(0,6);n=f+t
        mons=[0]+[1<<i for i in range(n)]+[(1<<i)|(1<<j) for i in range(n) for j in range(i)]
        bank=[]
        for j in range(R.randrange(1,8)):
            g=[(R.randrange(1<<n),R.randrange(2)) for _ in range(R.randrange(1,5))]
            q=[m for m in mons if R.randrange(2)]
            bank.append((g,q))
        bank.append(([],[m for m in mons if R.randrange(2)]))
        for x in range(1<<f):
            values={source(bank,x|(y<<f)) for y in range(1<<t)}
            for b in (0,1):
                assert projection(bank,f,t,x,b)==(b in values),(bank,f,t,x,b)
                checks+=1
        cases+=1
    print(f'{cases} banks, {checks} exact projection comparisons, zero discrepancies')
if __name__=='__main__':main()
