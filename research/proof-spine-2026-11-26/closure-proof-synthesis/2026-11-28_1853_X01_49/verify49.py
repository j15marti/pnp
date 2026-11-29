#!/usr/bin/env python3
"""Standalone native root checker for X01-49 trees; Python 3 stdlib only.
Usage: python verify49.py native.eb.json tree.json
"""
import hashlib, json, itertools, sys
from collections import defaultdict
from pathlib import Path

def verify(native_path, cert_path):
    raw = Path(native_path).read_bytes()
    cert = json.loads(Path(cert_path).read_bytes())
    assert cert['input'] == [hashlib.sha256(raw).hexdigest(), 8*len(raw)]
    assert cert['guard'] == 'EMPTY'
    g = json.loads(raw); n = len(g['types']); p = 4*n
    assert g['format'] == 'STRICT-EB4-v1'
    assert all(t in ('E','B') for t in g['types'])
    adj = [[] for _ in range(p)]; seen = set(); pairs = set()
    def edge(i,j,b):
        adj[i].append((j,b)); adj[j].append((i,b))
    for i,j,b in g['edges']:
        assert 0 <= i < p and 0 <= j < p and b in (0,1)
        pair = tuple(sorted((i//4,j//4)))
        assert i not in seen and j not in seen and i//4 != j//4 and pair not in pairs
        seen.update((i,j)); pairs.add(pair); edge(i,j,b)
    assert len(seen) == p
    for i,t in enumerate(g['types']):
        if t == 'E':
            for j in (1,2,3): edge(4*i,4*i+j,0)
    coord = {}; arc_visits = 0
    for v in range(p):
        if v in coord: continue
        coord[v] = (v,0); queue = [v]
        for i in queue:
            r,a = coord[i]
            for j,b in adj[i]:
                arc_visits += 1
                if j in coord: assert coord[j] == (r,a^b)
                else: coord[j] = (r,a^b); queue.append(j)
    F = {}; source_words = 0
    for i,t in enumerate(g['types']):
        if t != 'B': continue
        a = [coord[4*i+j] for j in range(4)]
        S = tuple(sorted({v for v,b in a})); R = set()
        for word in itertools.product((0,1),repeat=4):
            source_words += 1
            if sum(word) != 2: continue
            d = {}; ok = True
            for (v,b),x in zip(a,word):
                if v in d and d[v] != x^b: ok = False; break
                d[v] = x^b
            if ok: R.add(tuple(d[v] for v in S))
        F[(S,tuple(sorted(R)))] = None
    F = list(F); joins = 0; scans = 0; eliminations = 0
    while True:
        inc = defaultdict(list)
        for i,(S,R) in enumerate(F):
            scans += len(S)
            for v in S: inc[v].append(i)
        candidates = [v for v,I in inc.items() if len(I)<=2 and len(set().union(*(set(F[i][0]) for i in I)))<=8]
        if not candidates: break
        v = min(candidates); I = inc[v]; parents = [F[i] for i in I]
        S = tuple(sorted(set().union(*(set(s) for s,r in parents))-{v})); R = set()
        for words in itertools.product(*(r for s,r in parents)):
            joins += 1; d = {}; ok = True
            for (s,r),word in zip(parents,words):
                for x,b in zip(s,word):
                    if x in d and d[x]!=b: ok=False; break
                    d[x]=b
                if not ok: break
            if ok: R.add(tuple(d[x] for x in S))
        F = [f for i,f in enumerate(F) if i not in I]+[(S,tuple(sorted(R)))]; eliminations += 1
        if not R: break
    residual = hashlib.sha256(json.dumps(F,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    assert residual == cert['residual_sha256']
    visits = 0; nodes = 0
    def close(G):
        nonlocal visits
        D = {v:3 for S,R in G for v in S}
        while True:
            E = D.copy()
            for S,R in reversed(G):
                a=[0]*len(S); live=False
                for w in R:
                    visits += 1
                    if all(D[v]&(1<<b) for v,b in zip(S,w)):
                        live=True
                        for i,b in enumerate(w): a[i] |= 1<<b
                if not live: return None
                for v,b in zip(S,a): E[v] &= b
            if not all(E.values()): return None
            if E == D: return D
            D = E
    def check(G,t):
        nonlocal nodes
        nodes+=1; D=close(G)
        if 'conflict' in t: assert t=={'conflict':True} and D is None; return
        assert set(t)=={'split','children'} and D is not None and len(t['children'])==2
        v=t['split']; assert v in D
        for b,child in enumerate(t['children']):
            H=[(S,tuple(w for w in R if v not in S or w[S.index(v)]==b)) for S,R in G]
            check(H,child)
    check(F,cert['tree'])
    return {'verified':'UNSAT','input':cert['input'],'residual_sha256':residual,'arc_visits':arc_visits,'source_words':source_words,'projection_join_checks':joins,'incidence_scans':scans,'eliminations':eliminations,'tree_nodes':nodes,'tree_replay_row_visits':visits}

if __name__=='__main__':
    print(json.dumps(verify(*sys.argv[1:]),indent=2))
