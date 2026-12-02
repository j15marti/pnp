from itertools import product

def closed(mask, nxt, labels, init, b):
    return (mask >> init & 1) and all(
        not (mask >> i & 1) or ((labels[i] != 1-b) and (mask >> nxt[i] & 1))
        for i in range(len(nxt)))

def terminal(nxt, labels, init):
    seen=set(); s=init
    while s not in seen:
        if labels[s] != -1: return labels[s]
        seen.add(s); s=nxt[s]
    return None

def graph_tests():
    systems=checks=cycles=0
    n=4
    for labels in product((-1,0,1), repeat=n):
        choices=[range(n) if b==-1 else (i,) for i,b in enumerate(labels)]
        for nxt in product(*choices):
            systems+=1
            for init in range(n):
                t=terminal(nxt,labels,init)
                got=tuple(any(closed(mask,nxt,labels,init,b) for mask in range(1<<n)) for b in (0,1))
                expected=(True,True) if t is None else (t==0,t==1)
                assert got==expected,(nxt,labels,init,got,expected)
                cycles+=t is None; checks+=1
    return systems,checks,cycles

def separator_tests():
    count=certs=0; n=4; done=2*n; bad=done+1
    labels=(-1,)*(2*n)+(0,1)
    for bits in product((0,1),repeat=n):
        nxt=[]
        for i,b in enumerate(bits):
            after=i+1 if i+1<n else done
            nxt.append(n+i if b else after)
        for i,b in enumerate(bits):
            nxt.append((i+1 if i+1<n else done) if b else bad)
        nxt.extend((done,bad))
        assert terminal(nxt,labels,0)==0
        count+=1; seen=0
        for mask in range(1<<(2*n+2)):
            if closed(mask,nxt,labels,0,0):
                assert tuple((mask>>(n+i))&1 for i in range(n))==bits
                seen+=1; certs+=1
        assert seen>0
    return count,certs

def countdown_tests():
    pairs=0
    for H in range(1,129):
        nxt=[max(0,i-1) for i in range(H+1)]
        cls=[0]+[1]*H
        while True:
            keys=[(cls[i],cls[nxt[i]]) for i in range(H+1)]
            ids={}; new=[ids.setdefault(k,len(ids)) for k in keys]
            if new==cls: break
            cls=new
        assert len(set(cls))==H+1
        pairs+=H*(H+1)//2
    return 128,pairs

if __name__=='__main__':
    print('finite graphs, initial cases, nonterminating cases:',graph_tests())
    print('separator functions, valid certificates:',separator_tests())
    print('countdowns, distinct-state pairs:',countdown_tests())
    print('All assertions passed.')
