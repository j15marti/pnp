#!/usr/bin/env python3
"""Exact one-constraint deletion audit; finite exhaustive checks only."""
import itertools
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'audit'))
import original as o
from audit import closure


def polynomial(r,c):
    a,b,z=c
    return r.poly_from_masks([0,1<<a,1<<b,1<<z,(1<<a)|(1<<b),(1<<a)|(1<<z),(1<<b)|(1<<z)])


def audit(name,j):
    n=j['n'];cs=[c for layer in j['layers'] for c in layer]
    r=o.BooleanRingP3(n);ps=[polynomial(r,c) for c in cs]
    root,trace=closure(r,ps)
    root_refuted=o.gf2_in_span(root,1)
    masks=[sum(1<<v for v in c) for c in cs]
    full=[];near=[[] for c in cs]
    min_bad=len(cs)
    for assignment in range(1<<n):
        bad=[i for i,m in enumerate(masks) if (assignment&m) in (0,m)]
        min_bad=min(min_bad,len(bad))
        if not bad:full.append(assignment)
        elif len(bad)==1:near[bad[0]].append(assignment)
    rows=[]
    for i,c in enumerate(cs):
        models=full+near[i]
        patterns=sorted({tuple((a>>v)&1 for v in c) for a in models})
        semantic_equalities=[all(((a>>c[k])&1)==((a>>c[k+1])&1) for a in models) for k in (0,1)]
        w,tr=closure(r,ps[:i]+ps[i+1:])
        affine=[r.poly_from_masks([1<<c[k],1<<c[k+1]]) for k in (0,1)]
        derived=[o.gf2_in_span(w,p) for p in affine]
        refuted=o.gf2_in_span(w,1)
        assert (not full)==all(semantic_equalities)
        if not root_refuted:
            assert all(o.gf2_in_span(root,p) for p in w.values())
        rows.append({'deleted_clause':i,'variables':c,'relaxed_models':len(models),
                     'boundary_patterns':patterns,'semantic_equalities':semantic_equalities,
                     'closure_refuted':refuted,'closure_equalities':derived,'closure_rank':len(w)})
    return {'name':name,'n':n,'m':len(cs),'full_models':len(full),
            'minimum_total_violations':min_bad,'root_closure_trace':trace,
            'root_closure_refuted':root_refuted,'deletions':rows}


def signed_stall():
    j=json.loads((ROOT/'audit/counterexample.json').read_text())
    r=o.BooleanRingP3(j['n_free']);ps=o.nae_to_polys(r,j['n_free'],j['clauses'])
    root,tr=closure(r,ps);assert not o.gf2_in_span(root,1)
    failures=[]
    for i,c in enumerate(j['clauses']):
        w,ct=closure(r,ps[:i]+ps[i+1:])
        assert all(o.gf2_in_span(root,p) for p in w.values())
        # Equality of literal values, respecting the fixed last variable.
        pairs=[]
        for (u,s),(v,t) in zip(c,c[1:]):
            ms=([0] if s^t else [])
            if u<r.n:ms.append(1<<u)
            if v<r.n:ms.append(1<<v)
            pairs.append(r.poly_from_masks(ms))
        failures.append({'clause':i,'rank':len(w),'refuted':o.gf2_in_span(w,1),
                         'both_literal_equalities_derived':all(o.gf2_in_span(w,p) for p in pairs)})
    assert not any(a['refuted'] or a['both_literal_equalities_derived'] for a in failures)
    return {'name':'signed_24_variable_known_UNSAT_stall','four_layer':False,
            'root_trace':tr,'all_deletions_span_dominated':True,'deletions':failures}


def main():
    results=[]
    for name in ['unsat_example.json','matching_counterexample.json','exchange_counterexample.json']:
        j=json.loads((ROOT/'four_layer'/name).read_text())
        results.append(audit(name,j))
    j=json.loads((ROOT/'cooperative_proof/stress_result.json').read_text())
    results.append(audit('15_variable_stress',j))
    signed=signed_stall()
    out={'four_layer_audits':results,'signed_stall_audit':signed}
    Path(__file__).with_name('results.json').write_text(json.dumps(out,indent=2))
    for a in results:
        print(json.dumps({'name':a['name'],'n':a['n'],'models':a['full_models'],
                          'min_violations':a['minimum_total_violations'],
                          'deletions_still_UNSAT':sum(d['relaxed_models']==0 for d in a['deletions']),
                          'deletions_proving_equalities':sum(all(d['closure_equalities']) for d in a['deletions']),
                          'deletions_algebra_refuted':sum(d['closure_refuted'] for d in a['deletions'])}))
    print(json.dumps({'signed_stall_deletions':len(signed['deletions']),'all_span_dominated':True,'new_refutations':0}))

if __name__=='__main__':main()
