"""Finite validation of the regular multitape grid recurrence.
Not a uniformity, hierarchy, or complexity benchmark.
Two binary tapes, binary global state, arbitrary transition table.
"""
import random
from fractions import Fraction


def or_tree(values):
    assert len(values) and len(values) & (len(values)-1) == 0
    while len(values)>1:
        values=[a|b for a,b in zip(values[::2],values[1::2])]
    return values[0]


def run(seed=20261204, cases=240):
    rng=random.Random(seed)
    record_checks=0
    transition_checks=0
    read_checks=0
    boundary_checks=0
    for _ in range(cases):
        # Enough padding to prevent a head from crossing either boundary.
        T=rng.randint(1,24)
        W=1 << ((2*T+8).bit_length())
        origin=W//2
        table={(s,a,b):(rng.randrange(2), (rng.randrange(2),rng.randrange(2)),
                         (rng.choice((-1,0,1)),rng.choice((-1,0,1))))
               for s in (0,1) for a in (0,1) for b in (0,1)}
        sym=[[rng.randrange(2) for _ in range(W)] for _ in range(2)]
        state=rng.randrange(2)
        ref=[t[:] for t in sym]; ref_state=state; pos=[origin,origin]
        head=[[int(j==origin) for j in range(W)] for _ in range(2)]
        for step in range(T+1):
            assert ref_state==state
            record_checks+=1
            for k in range(2):
                for j in range(W):
                    assert sym[k][j]==ref[k][j]
                    assert head[k][j]==int(j==pos[k])
                    record_checks+=2
                assert sum(head[k])==1 and 0<pos[k]<W-1
                boundary_checks+=1
            if step==T: break
            # Grid: each read uses a balanced binary OR tree of masked cells.
            read=[or_tree([h&v for h,v in zip(head[k],sym[k])]) for k in range(2)]
            assert read==[ref[k][pos[k]] for k in range(2)]
            read_checks+=2
            ns,wr,mv=table[(state,*read)]
            new_sym=[]; new_head=[]
            for k in range(2):
                new_sym.append([(head[k][j]&wr[k])|((1-head[k][j])&sym[k][j]) for j in range(W)])
                new_head.append([((head[k][j-1] if j else 0)&int(mv[k]==1))|
                                 (head[k][j]&int(mv[k]==0))|
                                 ((head[k][j+1] if j+1<W else 0)&int(mv[k]==-1)) for j in range(W)])
            # Independent machine semantics.
            ref_state,ref_wr,ref_mv=table[(ref_state,ref[0][pos[0]],ref[1][pos[1]])]
            for k in range(2):
                ref[k][pos[k]]=ref_wr[k]
                pos[k]+=ref_mv[k]
            sym,head,state=new_sym,new_head,ns
            transition_checks+=1
    c=Fraction(6,5); d=Fraction(1,2)
    assert ((c+2)/(c*c)-c)/2-d==Fraction(1,90)
    # Check strict hierarchy inequalities with exact rational arithmetic.
    exp_checks=0
    for q in range(1,21):
        for denom in range(2,21):
            gamma=Fraction(denom-1,q*denom)
            # Choose h sufficiently large for q max(1,h*gamma) < h-1.
            h=max(q+2,denom+1)
            assert q*max(Fraction(1),h*gamma)<h-1
            exp_checks+=1
    print(dict(cases=cases,record_checks=record_checks,transition_checks=transition_checks,read_checks=read_checks,boundary_checks=boundary_checks,exponent_checks=exp_checks,FLMV_margin='1/90'))


if __name__=='__main__':run()
