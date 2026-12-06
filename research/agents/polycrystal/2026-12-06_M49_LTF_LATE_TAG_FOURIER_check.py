#!/usr/bin/env python3
"""M49-LTF: exact integer checks of late-tag Fourier counterexample."""
import itertools as it, json

def parity(x):return x.bit_count()&1

def Q(x):
    a,b,c=[(x>>i)&1 for i in range(3)]
    return (a*b)|((a*c)<<1)|((b*c)<<2)

def H(c):
    return (parity(c&3))|(parity(c&12)<<1)|(parity(c&48)<<2)|(parity(c&21)<<3)

def lin(cols,c):
    a=0
    for i,v in enumerate(cols):
        if c>>i&1:a^=v
    return a

def span(v):
    S={0}
    for x in v:S|={a^x for a in S}
    return S

def construct(b):
    r=((b&1)<<2)|(b&2)|((b&4)>>2)
    S={u for u in range(8) if parity(u&r)==(b==7)}
    u=min(S);P={v^u for v in S}
    d1,d2=sorted(P-{0})[:2]
    # extend the three independent coefficient constraints to a full basis
    basis=[15,51,21];out=[d1,d2,u]
    for c in [1,2,4,8,16,32]:
        if c not in span(basis):basis.append(c);out.append(0)
    table={lin(basis,c):lin(out,c) for c in range(64)}
    cols=[table[1<<i] for i in range(6)]
    assert {lin(cols,c) for c in range(64) if H(c)==15}==S
    return S,cols

def main():
    assert {c for c in range(64) if H(c)==0}=={0,15,51,60}
    assert all(c.bit_count()==3 for c in range(64) if H(c)==15)
    groups={b:construct(b) for b in range(1,8)};tables={};local=0;full=0
    for b,(S,L) in groups.items():
        # all 128 local source assignments; derive the 6-bit reply vector
        table={}
        for x,t in it.product(range(8),range(16)):
            reply=sum((parity(x&L[i])^parity(t&H(1<<i)))<<i for i in range(6))
            target=parity(b&Q(x))^parity(15&t)
            assert table.setdefault(reply,target)==target;local+=1
            for y in range(8):
                assert table[reply]^parity(b&(y^Q(x)))==parity(b&y)^parity(t&15);full+=1
        assert len(table)==64;tables[b]=table
    # Check all 512 3-bit linear sections, all seven target constraints.
    good=0;checks=0
    for v in it.product(range(8),repeat=3):
        passed=[]
        for b,(S,L) in groups.items():passed.append(lin(v,b) in S);checks+=1
        good+=all(passed)
    assert good==0
    # A four-bit linear cache: y and x_1.
    assert all(bool(S&{0,1}) for S,L in groups.values())
    # Full-static escape: use two weight-two representations in group 1 with
    # same tag and base difference 1. Store its tag+base mask with y_1.
    S,L=groups[1];pairs=[(a,c) for a,c in it.combinations(range(64),2) if a.bit_count()==c.bit_count()==2 and H(a)==H(c) and lin(L,a^c)==1]
    assert pairs;a,c=pairs[0];assert H(a)!=0
    # Global measurement mask: base bits 0..2; group tags at 3+4*(b-1).
    def word(b,z):return lin(groups[b][1],z)|(H(z)<<(3+4*(b-1)))
    helper=word(1,a);witness=[]
    for b,(S,L) in groups.items():
        # choose mask 0 unless b=7; 1 then. Combine with one helper representation if b low bit set.
        want=int(b==7);z=next(j for j in range(64) if H(j)==15 and lin(L,j)==want)
        reps={b:z}
        if b&1:reps[1]=reps.get(1,0)^(c if b==7 else a)
        result=0
        for g,j in reps.items():result^=word(g,j)
        assert result==(15<<(3+4*(b-1)))^(helper if b&1 else 0)
        cost=sum(j.bit_count() for j in reps.values());assert cost<=6
        witness.append(cost)
    # Enumerate all graph functions consistent with the three coordinate constraints.
    def component(mask, x, r):
        v=[i for i in range(3) if not (r>>i&1)]
        idx=((x>>v[0])&1)|(((x>>v[1])&1)<<1)
        return mask>>idx&1
    valid_graphs=0;flat_checks=0;hull_checks=0
    for masks in it.product(range(16),repeat=3):
        F=[sum(component(masks[i],x,1<<(2-i))<<i for i in range(3)) for x in range(8)]
        if not all(parity(b&(F[x]^F[x^(((b&1)<<2)|(b&2)|((b&4)>>2))]))==(b==7) for b in range(1,8) for x in range(8)):continue
        valid_graphs+=1
        points=[x|(F[x]<<3) for x in range(8)]
        assert len(span([v^points[0] for v in points]))==64;hull_checks+=1
        assert all((F[0]^F[u]^F[v]^F[u^v])==(Q(0)^Q(u)^Q(v)^Q(u^v)) for u in range(8) for v in range(8))
        for x in range(8):
            for u,v in it.combinations(range(1,8),2):
                assert F[x]^F[x^u]^F[x^v]^F[x^u^v];flat_checks+=1
    print(json.dumps({'graph_candidates':4096,'valid_graphs':valid_graphs,'affine_flat_checks':flat_checks,'full_hull_checks':hull_checks,'local_decoder_rows':local,'full_correctness_checks':full,'linear_section_constraints':checks,'successful_three_bit_late_linear_sections':good,'static_escape_probe_counts':witness,'groups':{b:{'support':sorted(S),'base_columns':L,'tag_columns':[H(1<<i) for i in range(6)]} for b,(S,L) in groups.items()},'static_helper_coefficients':[a,c]},indent=2))
if __name__=='__main__':main()
