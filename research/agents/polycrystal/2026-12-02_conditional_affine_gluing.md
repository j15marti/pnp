# Conditional affine gluing — 2026-12-02 Pacific

Status: PROVED WITH SCOPE / COMPUTATIONAL. P vs NP remains OPEN.

## Exact gluing lemma
For a Boolean formula F and pivot v, let A_b be any sound affine equations on remaining variables under v=b. If a row h lies in both coefficient row spaces, obtain its right sides t_0,t_1 by Gaussian elimination with provenance. Then F entails h*x + (t_0 XOR t_1)v = t_0 over GF(2). Proof: evaluate separately at v=0 and v=1. If one branch is certified inconsistent, force the opposite value; if both are inconsistent, F is UNSAT. This does not require the affine systems to characterize all models. Row-space intersection is polynomial by elimination of the concatenated bases with provenance. Repeat only on rank increase or other bounded progress. At most n independent unconditional equations can be added before inconsistency; this does not bound all nonlinear solving work.

## Experiment
For each variable and both polarities, simplify clauses, group by exact remaining scope, enumerate each scope (at most 3 variables), extract all constant parity characters, and row-reduce. Intersect branch coefficient row spaces and glue their RHS values. No permanent branching. Baseline is identical scope extraction without conditioning, not full overlapping five-variable closure.

Existing local benchmark /mnt/data/deferred_crystal/input.txt, first ten IDs per size (suffix <10): 10 each at n=20,50,100. No new unconditional affine equations in any of the 30 cases. At n=20 one formula had minimum branch rank 1 for a pivot; no corresponding new unconditional equation. No contradictions or forced pivots detected. Labels inherited, not independently reverified in this experiment.

Four direct parity-chain controls n=20,50,100,200 had baseline and final rank n-2. Three hidden-guard controls:

n,k,baseline_rank,final_rank,joined,seconds
16,5,0,5,5,0.002773943
61,20,0,20,20,0.047846437
151,50,0,50,50,0.292052058

Control generator (1-based variables):
```python
def hidden_guard(k):
    cs=[]
    for i in range(k):
        x,a,b=2+3*i,3+3*i,4+3*i
        cs.extend([(1,x,a),(1,x,-a),(-1,-x,b),(-1,-x,-b)])
    return 1+3*k,cs
```
Each pair resolves to (v OR x) and (NOT v OR NOT x); hence x XOR v=1, exactly k independent equations. The controls are deliberately favorable and ordinary resolution can recover these equations too. This is not a speedup claim against resolution. Timings are single local runs. No full C++ integration or independent general certificate checker was run. No universal nonlinear rank contraction is established.

## Next target
Use affine row-space intersection after bounded regional resolution rather than exact-scope extraction alone. Compare incremental rank gain against binary implication SCC and bounded resolution, retaining only independent equations. Charge all failed probes. Track nonlinear projected rank separately from total rank. For random instances the present method shows no benefit; do not increase probe depth blindly. A universal guarantee of low residual nonlinear rank is OPEN.
