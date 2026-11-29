import json, sys, hashlib
def rank(vecs):
    basis={}
    for v in vecs:
        while v:
            h=v.bit_length()-1
            if h in basis: v^=basis[h]
            else: basis[h]=v; break
    return len(basis)
data=json.load(open(sys.argv[1])); summ=[]
for I in data:
    r0=len(I['root']['B']) if I['root']['B'] else None
    rootB=[int(x,16) for x in (I['root']['B'] or [])]
    gains=[];refuted=0;onearm=0;absorb=0;sat=0
    for (p,q),arms in zip(I['guards'],I['arms']):
        res=[a['result'] for a in arms]
        if 'SAT' in res: sat+=1
        alive=[a for a in arms if a['result']!='UNSAT']
        if not alive: refuted+=1; continue
        Bs=[[int(x,16) for x in a['B']] for a in alive]
        for b in Bs:
            if len(b)>r0+1: absorb+=1
        if len(alive)==1: onearm+=1; g=len(Bs[0])-r0
        else:
            U,W=Bs; g=len(U)+len(W)-rank(U+W)-r0
        gains.append(g)
    summ.append({'mode':I['mode'],'n':I['n'],'m':I['m'],'seed':I['seed'],'root':I['root']['result'],'root_rank':r0,
      'guards':len(I['guards']),'both_refuted':refuted,'one_arm_refuted':onearm,'arms_with_extra_rank':absorb,
      'positive_gain_guards':sum(1 for g in gains if g>0),'max_gain':max(gains) if gains else None,'sat_arms':sat,
      'ops':I['root']['ops']+sum(a['ops'] for arms in I['arms'] for a in arms)})
for s in summ: print(s)
json.dump(summ,open(sys.argv[2],'w'),indent=0)
