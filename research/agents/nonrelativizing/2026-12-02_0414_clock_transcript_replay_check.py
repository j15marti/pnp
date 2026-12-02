"""Exhaustive 3-query adaptive tree test of capped two-block transcript replay.
Truth types 0,1 represented by actual 1-variable CNFs, not free witness checks.
Cost proxy = sum of encoded formula weights on each path; budgets checked separately.
This is a finite semantic test, not a machine running-time benchmark.
"""
from itertools import product

CNF = {0: ((1,),(-1,)), 1: ((1,),)}
ASSIGNMENTS = (0,1)

def holds(formula, a):
    return all(any((a == 1) if l > 0 else (a == 0) for l in clause) for clause in formula)

def replay(types, transcript):
    node=0; queries=[]; cost=0
    for bit in transcript:
        f=CNF[types[node]]
        queries.append((node,f,bit))
        cost += 1+sum(1+len(c) for c in f)
        node=2*node+1+bit
    return queries, node-7, cost

def checked(types, transcript):
    queries, leaf, cost = replay(types, transcript)
    # Existentially check one witness for each YES (enumerated here).
    if any(not any(holds(f,a) for a in ASSIGNMENTS) for _,f,b in queries if b):
        return False, False, leaf, cost
    # Universally challenge a NO, replay to its address, evaluate the assignment.
    for j, (_,_,b) in enumerate(queries):
        if b: continue
        rerun, _, _ = replay(types, transcript)
        f=rerun[j][1]
        if any(holds(f,a) for a in ASSIGNMENTS):
            return True, False, leaf, cost
    return True, True, leaf, cost

def main():
    transcripts=list(product((0,1), repeat=3))
    trees=cases=checks=naive_fail=0
    for types in product((0,1), repeat=7):
        actual=[]; node=0
        for _ in range(3):
            f=CNF[types[node]]
            b=int(any(holds(f,a) for a in ASSIGNMENTS)); actual.append(b)
            node=2*node+1+b
        _, correct_leaf, cost=replay(types, actual)
        rows=[checked(types,b) for b in transcripts]
        assert [transcripts[i] for i,r in enumerate(rows) if r[1]] == [tuple(actual)]
        trees+=1; checks+=len(rows)
        for labels in product((0,1), repeat=8):
            # Every possible leaf labeling and budget from 0 through maximum cost.
            for budget in range(16):
                expected=bool(labels[correct_leaf] and cost<=budget)
                accepted=any(exact and labels[leaf] and c<=budget for _,exact,leaf,c in rows)
                naive=any(yes and labels[leaf] and c<=budget for yes,_,leaf,c in rows)
                assert accepted==expected
                naive_fail+=int(naive and not expected)
                cases+=1
    print(f'truth-labelled trees={trees}; transcript checks={checks}; capped leaf-label cases={cases}; yes-only false accepts={naive_fail}; exact discrepancies=0')

if __name__=='__main__': main()
