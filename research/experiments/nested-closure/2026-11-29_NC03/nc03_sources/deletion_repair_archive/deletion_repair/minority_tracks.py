#!/usr/bin/env python3
"""Three symmetry-reduced repair modes, exporting safe parity deductions.
Each deleted track uses ONLY its own relaxed input plus local assumptions.
The root receives exclusions/parities. UNKNOWN remains undecided.
"""
import itertools
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'audit'))
sys.path.insert(0,str(ROOT/'cooperative_proof'))
import original as o
from audit import closure
from cooperate import affine_terminal


def source(n,clauses):
    r=o.BooleanRingP3(n)
    return r,o.nae_to_polys(r,n,clauses)


def mode_indicator(r,clause,minority):
    (v,s)=clause[minority]
    others=[lit for j,lit in enumerate(clause) if j!=minority]
    forms=[r.affine_form([v,u],s^t) for u,t in others]
    return r.poly_from_masks(r.mul_mask_lists(*forms))


def run(n,clauses,stop_on_decision=True):
    r,polys=source(n,clauses)
    root,trace=closure(r,polys)
    initial_refuted=o.gf2_in_span(root,1)
    logs=[];branch_calls=0
    for i,c in enumerate(clauses):
        if initial_refuted:break
        relaxed=polys[:i]+polys[i+1:]
        for mode in range(3):
            q=mode_indicator(r,c,mode)
            # Representative: minority literal 1; other two literals 0.
            assignment=[(v,int(j==mode)^s) for j,(v,s) in enumerate(c)]
            assumptions=[r.poly_from_masks([1<<v]+([0] if a else [])) for v,a in assignment]
            branch,bt=closure(r,relaxed+assumptions);branch_calls+=1
            if not o.gf2_in_span(branch,1):continue
            # Global complement symmetry supplies the opposite orientation.
            u,t=c[(mode+1)%3];v,s=c[(mode+2)%3]
            parity=r.poly_from_masks([1<<u,1<<v]+([0] if 1^s^t else []))
            assert polys[i]^q==parity
            before=len(root)
            root,rt=closure(r,list(root.values())+[q,parity])
            logs.append({'deleted_clause':i,'excluded_minority':mode,
                         'representative_assignment':assignment,
                         'opposite_pair':[u,v],'xor_rhs':1^s^t,
                         'rank_before':before,'rank_after':len(root),
                         'branch_trace':bt,'root_trace':rt,
                         'source_support_for_mode_exclusion':'all source clauses except deleted clause',
                         'source_support_for_parity':'mode support plus restored clause'})
            if o.gf2_in_span(root,1):break
        if o.gf2_in_span(root,1):break
    if o.gf2_in_span(root,1):status='UNSAT';terminal={}
    else:
        status,terminal=affine_terminal(r,root,polys)
        status=status or 'UNKNOWN'
    return {'status':status,'initial_trace':trace,'initially_refuted':initial_refuted,
            'branch_calls':branch_calls,'final_rank':len(root),'affine_terminal':terminal,'messages':logs}


def main():
    out=[]
    for name in ['matching_counterexample.json','exchange_counterexample.json']:
        j=json.loads((ROOT/'four_layer'/name).read_text());n=j['n']
        clauses=[[(v,0) for v in c] for layer in j['layers'] for c in layer]
        result=run(n,clauses)
        for a in range(1<<n):
            if all(len({((a>>v)&1)^s for v,s in c})==2 for c in clauses):
                for msg in result['messages']:
                    u,v=msg['opposite_pair'];assert (((a>>u)^(a>>v))&1)==msg['xor_rhs']
        out.append({'name':name,'four_layer':True,**result})
    j=json.loads((ROOT/'cooperative_proof/stress_result.json').read_text())
    clauses=[[(v,0) for v in c] for layer in j['layers'] for c in layer]
    out.append({'name':'15_variable_stress','four_layer':True,**run(j['n'],clauses)})
    j=json.loads((ROOT/'audit/counterexample.json').read_text())
    out.append({'name':'24_variable_signed_UNSAT_unanchored','four_layer':False,
                **run(j['n_total'],j['clauses'])})
    Path(__file__).with_name('minority_results.json').write_text(json.dumps(out,indent=2))
    for a in out:print(json.dumps({k:v for k,v in a.items() if k!='messages'}))

if __name__=='__main__':main()
