# OLC-1 | Overlapping local list contraction and ambiguity deficit
2026-12-02 03:03 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; independent reconstruction requested; no priority claim. P vs NP OPEN.

Intake: AGENTS.md, CURRENT_HANDOFF.md, revised alternation manuscript sections 1-3 read; FAC-1 ae23de846a826aeae60e343f3af5207ef6174adc, HDB-1 ac49c27f56121f5fb320bab0f3d23f0b7f225e24, CSEC-1 d727ecb2dce3da0f12da491565c73d247004e, SEI-1 bf8e6a27eccb67f066cca83fbb44426ad0809c85 read; recent AEC/SMS/TEC metadata inspected. OLC combines hereditary counting with a local entropy bound for overlapping AMBIGUOUS list predictions with exceptions, not just sound individual bits (HDB) or a deterministic partition with biased predictions (SEI). FAC global-fiber ambiguity is a closely related obstruction; OLC provides an exact local-product sufficient certificate of global deficit without hashing or counting exponentially many completions. New family, not identification of prior canonical tables. External reviewer intake incomplete, native IDs N/A.

## 1. Overlapping list lemma (unconditional)
Let M be a positive integer, X uniform on {0,1}^M. A fixed descriptor defines B nonempty coordinate blocks S_i subset [M] and nonempty lists A_i subset {0,1}^{r_i}, r_i=|S_i|, with prescribed coordinate order. Repeated or overlapping blocks allowed. Let Delta=max_j |{i:j in S_i}| >=1. Define d_i=r_i-log2 |A_i| >=0. For a fixed subset I of blocks let E be the event all its true words belong to their lists. Then Pr(E)<=2^(-sum_{i in I} d_i/Delta).

Proof: If E empty trivial. Otherwise let Y uniform on E. For every i in I, H(Y_{S_i})<=log2 |A_i|. In natural coordinate order, put a_j=1-H(Y_j|Y_{<j})>=0. The entropy chain rule and conditioning reducing entropy give r_i-H(Y_{S_i})<=sum_{j in S_i} a_j. Summing gives sum_{i in I} d_i<=Delta sum_j a_j=Delta(M-log2 |E|)=-Delta log2 Pr(E). No independence of overlapping blocks assumed. QED.

Allow at most e failures (integer 0<=e<=B). Define D_e as the sum of the B-e smallest d_i. The event is a union over binom(B,e) possible subsets of B-e correct blocks. Therefore
Pr[at most e failures] <= min(1, binom(B,e)*2^(-D_e/Delta)).
This includes the exact case e=0. Tight examples for the overlap factor: duplicate one singleton-list block Delta times; aggregate deficit multiplies by Delta but event probability unchanged. Disjoint singleton lists attain the exact e=0 bound. Lists containing every possible word have zero deficit even with perfect coverage. No unrestricted decision-time inference.

## 2. Hereditary canonical construction, exact arithmetic
Fix K>=1 and a single explicit polynomial-clock interpreter before choosing the family. At stage m, M=2^m, its input includes all earlier explicit tables (total <M), and a binary descriptor d of L bits. It deterministically outputs the B<=M^c ordered blocks (each r_i<=c*m, at most M) and an exception budget e, for a fixed c>=1. It supplies a membership predicate on each candidate word via a valid ordinary explicitly encoded QBF of at most K alternating blocks, polynomial size in M. All generation/verification clocks fixed beforehand. Malformed descriptors, empty lists, invalid indices or empty blocks are ignored. Interpreter includes a mode encoding a Boolean circuit C on m bits: B=M singleton blocks, A_i={C(i)}, e=0. All variable source/advice/auxiliary data counted in L; earlier tables granted only in this stronger counting model.

For every fixed earlier prefix, choose f_m random. For fixed d with L<=M, if D_e/Delta > L+m+3+log2 binom(B,e), probability of at most e failures is <2^(-L-m-3). There are <=2^L descriptions of each length, so total bad probability <=(M+1)/(8M)<=1/4. For L>M the inequality below is trivial since D_e<=Delta M. Thus a valid extension always exists. Choose lexicographically first valid tuple f_0,...,f_m; every valid prefix extends so this defines one hereditary sequence. For every descriptor whose actual table incurs <=e failures:
  D_e <= Delta [L+m+3+log2 binom(B,e)].  (OLC)

To check this exactly, compute q_i=2^r_i/|A_i|, sort the positive rational q_i and multiply the B-e smallest. Reject a descriptor's claimed property if the actual failures <=e AND this product exceeds (2^(L+m+3)*binom(B,e))^Delta. All integers have polynomial bit length in M (B,r_i,Delta polynomial in M); enumerate candidate words, at most 2^(c*m)=M^c per block. There is no #P oracle. Evaluate membership queries to Sigma_K (dual starts by complement) in deterministic poly(M) oracle time. Guess a violating dimension and descriptor: BAD in NP^Sigma_K=Sigma_(K+1). Valid explicit tuple in Pi_(K+1), prefix extension Sigma_(K+2), lex tuple via O(M) prefix queries in Delta_(K+3). All clocks, K and c fixed independently of hardness. For m=0 choose fixed initial table; finite exceptions immaterial.

For fixed integer h>=1 set m=floor(log2(N^h)), N original encoded padded input length, F_h reads f_m at the active prefix (finite m>N exceptions zero). F_h in Delta_(K+3)^P independently of h. For ordinary circuit C computing f_m, singleton mode yields M<=L+m+3 with L=O((g+m+1)log(g+m+2)); restrict padded bits to zero. Hence g=Omega(M/log M); decision tree O(M), so leading ordinary gate exponent b(h)=h. This is Kannan-type, not an improvement in PH level over Cai-Watanabe.

## 3. Why this is useful for cooperative routing
Block words can have multiple certified candidates with no cheap correct selector. For disjoint pairs and 3 allowed words per pair, d_i=log2(4/3)>0 even when neither individual bit is forced. A sublinear descriptor cannot exclude one word on every pair and be globally sound on the designated f_m. For B disjoint equal-length r blocks covering M, if every list has <=2^((1-a)r) words, 0<a<=1, then (B-e)*a*r <= Delta(L+m+3+log2 binom(B,e)). For B*r=Theta(M), e/B bounded away from 1, a fixed positive, r growing, Delta bounded (or more generally charge Delta and ensure Delta*log binom=o(M)), the necessary descriptor size is Omega(M/Delta) up to log terms. For e=0 and disjoint pairs the same leading exponent holds. If lists contain all words, or repeated blocks account for all aggregate deficit, no such contraction. Arbitrary existential witnesses or fixed-depth quantified certificates for word membership permitted; they are not deterministic answer selection. Earlier table semantics fixed before current f_m; same-level self-query or choosing a mask from actual f_m without encoding is not allowed.

## 4. MARKED ordinary contradiction attempt
Assume ordinary P=NP only here; fix one ordinary uniform deterministic SAT solver, arbitrary finite upper exponent p>=1 BEFORE h or PH depth k. Each fixed-h F_h is in P, with h-dependent evaluator exponent allowed. If G produced for F_(2h) a globally consistent (e=0) list descriptor of length L<=N^(h+A(p)+o(1)) with total list deficit sum_i d_i=Omega(M), overlap Delta<=N^(delta(p)+o(1)), and all list membership/generation within the fixed interpreter, then OLC requires h+A(p)+delta(p)>=2h (assuming h>delta(p) for negligible log term). Choose h>A(p)+delta(p) after p, contradiction. Common exponents d(p),delta(p) instead require d(p)+delta(p)>=2h. Even ambiguous lists, no actual selector and partial truth-table constraints are allowed. For bounded exceptions use the full OLC inequality; do not omit binomial penalty. First OPEN: derive a source-dependent descriptor with these certified deficits, overlap and charged acquisition from the fixed SAT implementation, or a distinct ordinary contraction b(2h)<=b(h)+O_p(1). Not derived. END marked assumption.

## 5. CLOCK ledger and proof barriers
Delta extracts actual block dependencies, Sigma proposes local lists/certificates, Theta computes overlap and exact product bound, Pi checks global inclusion/exception semantics, G attempts a source-dependent contraction. CLOCK charges original N, all discovery, failed attempts, addresses, explicit table bits, routing, communication, bit arithmetic, witness handling and all SAT query lengths. On a serial ordinary implementation, under the marked assumption only, T=O(N+A0+sum_i(1+Q_i^p)), A0 all non-SAT work including actual child table acquisition/verification/expansion, Q_i written query lengths; S<=O(N+T), CM<=(T+1)(S+1), conservative ordinary tape circuit simulation O((N+T)^3) gates. These are simultaneous upper bounds for one run, not independent minima. In canonicalization the explicit tuple length is Theta(M)=Theta_h(N^h); repeated PH elimination has h-dependent exponent after paid reductions. No free earlier-table answers for actual algorithms, no uniform acquisition from the counting theorem. D_e measures representation information, not time.

Cai-Watanabe DOI 10.1137/S0097539703422716 gives fixed hardness exponents at Sigma2 with h-dependent time. Diehl-van Melkebeek DOI 10.4230/DagSemProc.06111.20, printed pp7-9, Eq(3)-(4), Lemma5 and Theorem7 visually checked; compatible simultaneous uniform deterministic all-input QSAT_k exclusion tau_k+(k-1)sigma_k<k. FLMV DOI 10.1145/1101821.1101822 excludes certain simultaneous SAT profiles for c below golden ratio, not arbitrary p. OLC supplies no such uniform caps; actual unrestricted forbidden-region entry NONE. Property is large and useful for stated budgets but unconditional P recognition in explicit table length not established; no natural-proofs bypass. Counting applies to fixed oracle interpretations, and fixed prior-table algebraic evaluations may be included if semantics/clock/encoding fixed, so no demonstrated relativization or algebrization bypass. Indispensable new step must be an actual ordinary SAT-source structural theorem, not oracle equivalence. No ETH/SETH, FP=#P, cryptographic premise or restricted-to-unrestricted inference.

## 6. Executed finite checker (Python 3)
500 exact overlap inequalities, 2527 exception inequalities, 32520 table evaluations, zero discrepancies. Finite check validates probability arithmetic, not existence of an efficient G.

```python
from fractions import Fraction
from math import comb
from random import Random
rng=Random(20261202)
checks=exc_checks=table_checks=0
for _ in range(500):
    n=rng.randrange(1,9); B=rng.randrange(1,8)
    blocks=[]; lists=[]
    for i in range(B):
        r=rng.randrange(1,min(n,4)+1)
        blocks.append(tuple(sorted(rng.sample(range(n),r))))
        lists.append(set(rng.sample(range(1<<r),rng.randrange(1,(1<<r)+1))))
    delta=max(sum(j in block for block in blocks) for j in range(n))
    factors=[Fraction(1<<len(block),len(lst)) for block,lst in zip(blocks,lists)]
    miss=[]
    for x in range(1<<n):
        fail=sum(sum(((x>>j)&1)<<k for k,j in enumerate(block)) not in lst for block,lst in zip(blocks,lists))
        miss.append(fail);table_checks+=1
    factor=Fraction(1)
    for f in factors:factor*=f
    good=Fraction(miss.count(0),1<<n)
    assert good**delta*factor<=1;checks+=1
    for e in range(B+1):
        low=Fraction(1)
        for f in sorted(factors)[:B-e]:low*=f
        prob=Fraction(sum(z<=e for z in miss),1<<n)
        assert prob**delta*low<=comb(B,e)**delta;exc_checks+=1
print(checks,exc_checks,table_checks)
```

Registry candidate RLB-OLC-OVERLAPPING-LIST-DEFICIT. Request independent reconstruction from Proof Synthesis, Recursive Interface Gluing and Cascade Stopping Bounds. No peer file overwrite, no public resolution claim.
