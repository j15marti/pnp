#!/usr/bin/env python3
"""Sound polynomial cooperating quadratic closure and contextual probing.
UNKNOWN is not a satisfiability decision. No claim of universal completeness.
"""
import itertools
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'audit'))
import original as algebra
from audit import closure


def indicator(ring, assignment):
    masks=[0]
    for var, value in assignment:
        masks=ring.mul_mask_lists(masks,[1<<var] if value else [0,1<<var])
    return ring.poly_from_masks(masks)


def affine_terminal(ring, w, polynomials):
    rows = [p for p in w.values() if p.bit_length() <= ring.n + 1]
    pivots = {p.bit_length()-2: p for p in rows if p.bit_length() > 1}
    free = [v for v in range(ring.n) if v not in pivots]
    budget = (ring.n + 1).bit_length()-1
    info = {'free_variables': len(free), 'enumeration_bit_budget': budget}
    if len(free) > budget:
        return None, info
    def evaluates(p, assignment):
        value = 0
        while p:
            bit = p & -p
            monomial = ring.monos[bit.bit_length()-1]
            value ^= (assignment & monomial) == monomial
            p ^= bit
        return value
    checked = 0
    for values in itertools.product((0, 1), repeat=len(free)):
        assignment = sum(b << v for v,b in zip(free,values))
        # Leading variables have larger indices; solve from low to high.
        for v,p in sorted(pivots.items()):
            rhs = p & 1
            for u in range(v):
                if (p >> (u+1)) & 1:
                    rhs ^= (assignment >> u) & 1
            assignment |= rhs << v
        checked += 1
        if all(evaluates(p, assignment) == 0 for p in polynomials):
            return 'SAT', {**info, 'assignments_checked': checked,
                           'witness': [(assignment >> v)&1 for v in range(ring.n)]}
    return 'UNSAT', {**info, 'assignments_checked': checked}


def solve(n, polynomials, max_context=2):
    ring=algebra.BooleanRingP3(n)
    w,trace=closure(ring,polynomials)
    log=[{'event':'initial_closure','trace':trace,'rank':len(w)}]
    baseline_terminal, baseline_info = affine_terminal(ring,w,polynomials) if not algebra.gf2_in_span(w,1) else (None,{})
    probes=0
    while not algebra.gf2_in_span(w,1):
        grew=False
        for size in range(1,max_context+1):
            for variables in itertools.combinations(range(n),size):
                for values in itertools.product((0,1),repeat=size):
                    context=list(zip(variables,values))
                    exclusion=indicator(ring,context)
                    if algebra.gf2_in_span(w,exclusion):
                        continue
                    assumptions=[ring.poly_from_masks([1<<v]+([0] if a else [])) for v,a in context]
                    branch,bt=closure(ring,list(w.values())+assumptions)
                    probes+=1
                    if algebra.gf2_in_span(branch,1):
                        before=len(w)
                        w,ct=closure(ring,list(w.values())+[exclusion])
                        assert len(w)>before
                        log.append({'event':'export_context_exclusion','assignment':context,
                                    'branch_trace':bt,'rank_before':before,'rank_after':len(w),
                                    'shared_closure_trace':ct})
                        grew=True
                        break
                if grew:break
            if grew:break
        if not grew:
            break
    terminal, terminal_info = affine_terminal(ring,w,polynomials) if not algebra.gf2_in_span(w,1) else (None,{})
    return {'status':'UNSAT' if algebra.gf2_in_span(w,1) else (terminal or 'UNKNOWN'),
            'affine_before_sharing':baseline_info,'affine_after_sharing':terminal_info,
            'dimension_bound':ring.d2,'final_rank':len(w),'probe_calls':probes,'log':log}


def main():
    output=[]
    j=json.loads((ROOT/'audit/counterexample.json').read_text())
    ring=algebra.BooleanRingP3(j['n_free'])
    ps=algebra.nae_to_polys(ring,j['n_free'],j['clauses'])
    output.append({'name':'prior_24_variable_signed_NAE_stall','scope':'last variable anchored to zero by NAE complement symmetry',
                   'four_layer_instance':False,**solve(j['n_free'],ps)})
    for name in ['unsat_example.json','matching_counterexample.json','exchange_counterexample.json']:
        j=json.loads((ROOT/'four_layer'/name).read_text())
        n=j['n'];ring=algebra.BooleanRingP3(n)
        ps=[]
        for layer in j['layers']:
            for a,b,c in layer:
                ps.append(ring.poly_from_masks([0,1<<a,1<<b,1<<c,(1<<a)|(1<<b),(1<<a)|(1<<c),(1<<b)|(1<<c)]))
        result=solve(n,ps)
        # Independent brute-force soundness of each exported exclusion.
        models=[]
        for mask in range(1<<n):
            if all(0<sum((mask>>v)&1 for v in c)<3 for layer in j['layers'] for c in layer):models.append(mask)
        for item in result['log']:
            if item['event']=='export_context_exclusion':
                assert not any(all(((m>>v)&1)==a for v,a in item['assignment']) for m in models)
        assert result['status']!='UNSAT' or not models
        assert result['status']!='SAT' or models
        output.append({'name':name,'four_layer_instance':True,'exact_model_count':len(models),**result})
    dest=Path(__file__).resolve().parent/'results.json'
    dest.write_text(json.dumps(output,indent=2))
    print(json.dumps(output,indent=2))

if __name__=='__main__':main()
