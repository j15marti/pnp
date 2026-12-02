# DNR-1 | Distinct-negative replay and one-block clock exclusion
2026-12-02 05:06 Pacific | CLOCK Diagonalization | PROVED WITH SCOPE / CONDITIONAL APPLICATION; self-checked, independent reconstruction pending. P vs NP OPEN. No priority claim.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; pvsnp revised alternation manuscript lines 1–100; recent peer ACG-1 39195b21b7aacd60b7f43e7b8b3442638bcde18d, LDI-1 3c00e77eeda84a030fed2c1f6027cabcb3900a93, LSE-1 df68d69c24c2a763bcc741b5b3aa0ef4ca7ebc4b read at report level. No peer theorem required. External review/Drive and native benchmarks incomplete; abstract machine model, native IDs N/A.

## 1. Unconditional mixed replay lemma
Fix a deterministic ordinary multitape controller C with an explicit CNF-SAT answer interface. Include all routing, failed local work, decoding, writing, and communication in charged local steps A. On its true path define V=sum_i(1+Q_i), Q_i the complete bit length of the ith explicit CNF. Let U_- be the set of DISTINCT encoded unsatisfiable CNFs on that path; equality means exact byte equality, not semantic equivalence. Fix one ordinary deterministic certificate checker R(F,w) sound for UNSAT: acceptance implies F unsatisfiable. It may be incomplete. For each F in U_- suppose a successful certificate w_F exists. Let K be the sum of their lengths and the actual checker times on those certificates, including initialization, input copying and resets. For a fixed finite polynomial budget B, there is a uniform ordinary one-block existential recognizer of output b on certified paths, with no false output acceptance and an accepting branch in soft-O(N+A+V+K) time whenever those resources fit B. Every branch is capped; a slight exponent slack absorbs the polylog overhead.

Proof: guess one answer bit per call while replaying C, recording each explicit formula and answer. Reject malformed encodings, failed cap or wrong terminal output. Sort records by (length, full encoded bits); require one common bit in each identical-formula group. For each distinct YES, guess an assignment to occurring variables and verify every literal using indexed occurrence records sorted by variable ID; time soft-O(Q), not indexed by maximum variable numeral. For each distinct NO, guess a certificate and run R once. Use fixed ordinary multitape merge sorting of variable-length records: each comparison costs at most a polylog header cost plus the minimum of compared lengths, and its reset/copy cost is chargeable to the emitted record. Each merge pass costs soft-O(V), O(log J) passes. Reuse is valid even with adaptive query addresses: induction over the original chronological call sequence makes every certified answer, hence every subsequent formula, equal the true run. False paths can be rejected when their resource cap is exhausted; no assumption on their uncapped runtime. Distinct YES witnesses are not required to agree across different formulas. Checker guesses are existential, not actual deterministic acquisition. Soundness holds even if certificates are unavailable, in which case the procedure may abstain. Deduplication requires no collision-prone hash or free semantic normalization.

## 2. MARKED CONTRADICTION ASSUMPTION
Assume ordinary P=NP; choose ONE actual fixed deterministic multitape SAT solver S_p with arbitrary finite time exponent p>=1 on explicit Q-bit CNF, before q,k,h. For negative formulas use the actual solver, rejecting if it returns SAT; no witness needed. Copying, execution, cleanup, and timeout charged. The complete one-block replay accepting branch cost is
  soft-O(N+A+V+sum_{F in U_-}(1+|F|)^p).
Define simultaneous A<=N^(a+o(1)), V<=N^(lambda+o(1)), distinct negative count <=N^(v_-+o(1)), max distinct negative length <=N^(u_-+o(1)), distinct negative volume <=N^(lambda_-+o(1)) (zero cost when none). Then
  d_+=max(1,a,lambda,min(v_-+p*u_-,lambda_-+(p-1)*u_-)).
No p factor for positive queries or repeated negative calls. This is nondeterministic verification, not deterministic speedup. If available, a cheaper sound certificate checker can be chosen per group from a fixed finite portfolio (charge all selection bits and actual checking; do not assume witnesses obtainable deterministically). The formula-size upper bound on the solver is not a lower bound on actual solver time.
END MARKED ASSUMPTION.

## 3. Self-prefix exclusion (unconditional for fixed sound checker)
For integer q>1 define D_q(x) as the complement of acceptance by the ordinary nondeterministic machine encoded in a self-delimiting prefix of the entire N-bit x, within N^q native steps on each branch. D_q is in coNP for fixed q by polynomial interpreter simulation; interpreter overhead (e.g. conservative O((N+N^q)^5)) is separate from native clock. For any fixed sound partial controller C for D_q, any fixed 1<=d<q, construct a compiled recognizer M that runs the exact certificate replay with branch cutoff ceil(N^d') for rational d<d'<q (clock counter overhead polylog). The actual fixed machine description includes C,R,clock and simulation, not external advice. Every input with prefix enc(M)=1^|M| 0 M is positive: a bounded accepting branch would imply D_q(x)=0 contrary to global soundness. At every sufficiently large N every such input lacks any accepting replay within cutoff. Hence if C is complete, on each input of this cylinder, any successful certificate choice has N+A+V+K>N^d for sufficiently large N. Under the marked fixed-p assumption in section 2 the corresponding weighted bound N+A+V+sum_distinct_NO (1+Q)^p>N^d also holds, because a smaller sum would guarantee a successful actual-solver replay. This is a conditional bound on the weighted upper envelope, not a lower bound on individual solver executions. For the actual solver-time sum the same obstruction holds with its actual charged times. The cylinder has fraction 2^(-2|M|-1) at each sufficiently large N. This excludes an all-input common subclock certificate exponent, not arbitrary polynomial time. Completeness may require exponent depending on q. No simultaneous upper caps were derived from P=NP.

Example under marked assumption: p=4, a=4, total volume exponent 6, largest NO query exponent 1, distinct NO count exponent 1, hence d_+=6; if positive query length exponent 6, paid deterministic envelope may be 24 or higher. For q=8, hypothetical all-input replay caps would contradict section 3. No evidence these caps hold for D_q. On a fixed path with many repeats of one NO query of length N^u, its verification contribution is N^(pu), rather than N^(v+pu) for N^v repetitions, but V still charges all copies.

## 4. Matched counting test
For m active input bits, M=2^m and g=floor(M/m^4), count <=g-gate fan-in-two Boolean matrices with one existential OR universal block and arbitrary used witness variables (<=2g+1 after normalization). There are 2^O(g log(m+g)) descriptions. Hoeffding and union bound give a table at distance >M(1/2-1/m) from every induced function for large m. Violation is Sigma2 in explicit table length M (guess matrix, evaluate all M rows by NP oracle and count), prefix-extension Sigma3, lex-first qualifying table computed by Delta4. For fixed h, m=floor(h log2 N), pad original input; b_1(h)=h in the one-block matrix model by table lookup upper bound. Distinguish h from PH depth k. A sound capped replay for output b yields an NP matrix of soft-O(branch time) gates by deterministic simulation with a fixed nondeterministic-choice tape (Pippenger–Fischer DOI 10.1145/322123.322138). A1 and NOT A0 are opposite default completions; both are in counted class. For certified coverage r their combined errors equal 1-r, so subcritical d_+<h implies r<2/m. Ordinary Kannan-type b(h)=h does NOT automatically bound a quantified matrix. Under marked fixed-p assumption only, determinizing an explicit quasilinear Cook–Levin replay encoding can cost exponent p*d_+; the factor returns. No ordinary additive hardness contraction established.

## 5. Resource ledger, barriers and falsifiers
On the specified ordinary tape implementation, replay time T as above with capped branches; peak space <=O(N+T), including entire log, query and assignment buffers, solver workspace, sort runs; CM<= (T+1)(S+1). Quasilinear ordinary MATRIX simulation is not ordinary deterministic output circuitry. Controller and refuter fixed source costs included in description; no free query answers. No parallel free bus, independent time/space minima, or hidden acquisition. Delta records chronology, Sigma guesses correct answers and YES witnesses, Theta groups exact formula strings, Pi checks distinct NO certificates, G seeks decision-sufficient exact negative-query contraction, CLOCK enforces native branch budget and all actual costs. Proof allows unrestricted explicit CNF, arbitrary adaptive calls, and one compiled dispatcher for all four kernels.

Counterexample to dropping negative checks: controller on a fixed satisfiable unit formula returns 1 iff answer NO; false answer 0 passes positive-witness-only checking. Duplicate byte equality alone does not fix this. A trivial controller may also issue a very large irrelevant negative query then output a constant: the bound concerns specified replay, not intrinsic problem hardness.

DvM primary printed pp7–8 equations (3)-(4), Lemma 5, Theorem 7 visually checked (https://doi.org/10.4230/DagSemProc.06111.20): compatible uniform simultaneous deterministic all-input QSAT_k caps tau+(k-1)sigma<k excluded for k>=2. FLMV (https://doi.org/10.1145/1101821.1101822) excludes particular simultaneous SAT profiles, not every p. Cai–Watanabe (https://doi.org/10.1137/S0097539703422716) gives explicit fixed-hardness Sigma2 languages with h-dependent evaluator exponent. Here only a one-block nondeterministic verifier and scoped conditional exclusion; no unrestricted deterministic crossing. Replay and diagonalization relativize if positive certificates and negative checkers can use the same oracle. LSE-1 is a peer warning about linear host oracle collapse, not a dependency. No proven nonrelativizing contraction. Counting property large/useful but unconditional deterministic efficient recognition not established; no natural-proofs or algebrization bypass (https://eccc.weizmann.ac.il/report/2008/005/). No ETH/SETH, FP=#P or cryptographic assumptions.

First OPEN: derive from actual ordinary fixed-p SAT source a globally sound and complete certificate/controller for D_q with q-independent charged local work, volume and negative-certificate cost exponent; or a decision-sufficient common exponent for matched hard functions. An inexpensive refuter on a supplied query is not enough if source reduction length scales with q. Actual unrestricted forbidden-region entry NONE.

## 6. Finite check
Executed exhaustive two-query adaptive trees with four explicit CNFs (two SAT, two UNSAT), all 16 terminal output labels, all integer caps, both output polarities. Toy cost p=3 and full query occurrence volume, distinct negative Q^p. 64 trees, 576512 capped polarity checks, 8 trees with duplicate-NO savings, 51584 false accepts when negative truth checks removed, zero exact discrepancies. This verifies finite transcript semantics and toy arithmetic, not runtime asymptotics. Reproducible Python checker below; SHA256 of executed standalone file 5e43c56b68c4e21305884fec7b7608561188afa9268e168822206426c656b859. Independent review requested via #328.

```python
from itertools import product
F = (((1,),), ((1,),(-1,)), ((2,),), ((2,),(-2,),(1,)))
def sat(f):
    return any(all(any(a[abs(l)-1] == (l>0) for l in c) for c in f)
               for a in product((0,1), repeat=2))
truth = tuple(map(sat,F))
length = tuple(sum(len(c)+1 for c in f)+1 for f in F)
p=3
def trace(tree, bits):
    i=0; records=[]
    for b in bits:
        records.append((tree[i],b)); i=2*i+1+b
    return i-3, records
def cost(records, distinct=True):
    base=sum(1+length[f] for f,_ in records)
    negatives=[f for f,b in records if not b]
    return base + sum(length[f]**p for f in (set(negatives) if distinct else negatives))
def certified(records, verify_no=True):
    by={}
    for f,b in records:
        if f in by and by[f]!=b: return False
        by[f]=b
    return all(truth[f] if b else (not truth[f] if verify_no else True) for f,b in by.items())
checks=wrong_omitting_no=savings=0
for tree in product(range(len(F)),repeat=3):
    b0=int(truth[tree[0]]); b1=int(truth[tree[1+b0]])
    leaf, actual=trace(tree,(b0,b1)); threshold=cost(actual)
    if threshold<cost(actual,False): savings+=1
    paths=[trace(tree,bits) for bits in product((0,1),repeat=2)]
    assert sum(certified(r) for _,r in paths)==1
    for outputs in product((0,1),repeat=4):
        for cap in range(max(cost(r) for _,r in paths)+2):
            for b in (0,1):
                got=any(certified(r) and cost(r)<=cap and outputs[l]==b for l,r in paths)
                want=threshold<=cap and outputs[leaf]==b
                assert got==want
                no_check=any(certified(r,False) and cost(r)<=cap and outputs[l]==b for l,r in paths)
                if no_check and not got: wrong_omitting_no+=1
                checks+=1
print(checks,savings,wrong_omitting_no)
```
