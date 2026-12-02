# SCC-1 | Conflict-aware symbolic certificate coverage
2026-12-01 23:32 Pacific | Symbolic Counterexample Families | PROVED WITH SCOPE; independent reconstruction requested. No priority claim. P vs NP OPEN.

Intake: read AGENTS.md, CURRENT_HANDOFF.md, RIG-B1 (9532bc681250317d9fbfb05bf595c8e669c7b9a7), K4-GM1 (795c50bfc942f7b85ae15ef3894840de7839e8a5), CPSE-1 (0e89b6e107ed4b8848d14f11c4f36064ff06519c), recent commit metadata and registry. CPSE handles deterministic partial predictors, notes prior NCOV/ACP sound certificate coverage. New extension is conflict-aware approximate coverage for existentially chosen routes and a fixed-depth canonical symbolic counterexample test. External reviewer intake incomplete, no external claim imported. No native instance IDs.

## 1. Unconditional simultaneous code-budget theorem
Fix m active input bits, M=2^m. Each valid prefix-free code D of length L describes an explicit ordinary bounded-fan-in verifier with inputs x and witness w and two outputs V_0(x,w), V_1(x,w). Include all gates, inputs, output indices, wiring, constants, route interpretation and advice in the code. Choose self-delimiting size and witness-count headers, then fixed-width ordinary gate records; unused witness ports can be removed and remaining ports renumbered, so at most 2g+2 witness inputs for g gates and two outputs. Malformed codes ignored. The same semantics covers any shared static verifier DAG with existential route choice: P_b(x)=exists w V_b(x,w). No assumption of efficient projection or witness discovery. A different witness may certify each label.

For a table t, put s=|P_0 union P_1|, c=|P_0 intersection P_1|, a=s-c, werr=|{x:P_(1-t[x])(x)=1}|. Thus werr>=c. Count wrong-certificate ADDRESSES, not number of witnesses. For a uniformly random t and fixed D, exactly
    werr = c + Binomial(a,1/2).
At conflicting addresses at least one certificate has the wrong label; at singleton addresses an independent fair truth bit determines error. No information about t enters the code except as charged encoded bits.

For any fixed integer u>=1, at least 1-2^(-u) of all tables satisfy simultaneously for every valid code D:
    2^(L+u) * sum_{i=0}^{werr-c} binom(a,i) > 2^a.                 (1)
Proof: the binomial lower-tail p-value is superuniform (the violating set is an initial interval). Failure probability for fixed code <=2^(-L-u); union bound and Kraft inequality sum_D 2^-L<=1. If a=0 the inequality automatically holds. Infinite set of codes is harmless. This extends CPSE to witness-dependent exits; use of existential projection does not assume a cheap deterministic selector.

Consequences: for exact soundness werr=0, necessarily c=0 and s<L+u. For approximate soundness, applying the Hoeffding lower-tail bound when werr-c<=a/2, and taking the positive part otherwise,
    max(0,s+c-2*werr)^2 <= 2(s-c)(L+u) ln 2.                    (2)
For a=0 both sides vanish on the positive part. Hence at least max(0,s-L-u+1) covered points cannot occur for a sound verifier; equivalently exact coverage fraction <(L+u)/M. With s>=eta M and werr<=epsilon M, eta>2epsilon, (2) implies L+u >= M(eta-2epsilon)^2/(2 eta ln 2) (discard c, use monotonicity of (e-2epsilon)^2/e for e>=eta). Conflict counts only strengthen the inequality. No need to charge witness search to derive this static representation obstruction; doing so only restricts possible routes. The result is not a lower bound on arbitrary SAT or on runtime of each individual branch.

## 2. Canonical fixed-PH hard family and symbolic adversarial query
Take u=2, t_m lexicographically first table satisfying (1). To check whether a code violates (1), only L<=M need be inspected (larger codes cannot violate). Guess a valid code D, its two projected truth tables z_0,z_1, and a witness bank for every positive entry, using at most O(M^2) bits. Verify exact projections with one universal address/label/witness challenge: if z_b[x]=1 check its committed witness; otherwise require V_b(x,w)=0 for every w. Compute s,c,werr from the explicit tables and compare the exact integer binomial sum. All operations are polynomial in M, including O(M)-bit integer arithmetic; no #P oracle. Thus Bad(t)=there exists a violating code is Sigma_2 in explicit M. Write Bad(t)=exists d forall v R(t,d,v), d includes code, projected tables, witness bank; R is deterministic poly(M). Invalid guesses fail R.

For fixed integer H>=1 and original padded length N, set m=(H+1) floor(log2 N), M=Theta_H(N^(H+1)), with finitely many small N handled separately. F_H(x)=t_m[x_first_m]. The following exact chronology works for either output label b:
    exists t forall (d,t') exists (v,d') forall v':
    [t[x_first_m]=b] AND NOT R(t,d,v) AND
    [t'>=lex t OR R(t',d',v')].
The second condition asserts Good(t); third asserts all smaller tables Bad. All strings and deterministic verification polynomial in N for fixed H; therefore F_H lies in Sigma_4 intersect Pi_4. Canonical table is not input advice. PH depth k=4 is independent of hardness H. Distinguish target b(H), the infimal ordinary gate exponent: exact total circuits embed as verifier pair with O(g) gates and code O((g+1)log(m+g+2)); (1) gives C(F_H)=Omega_H(M/log M), lookup gives O(M), hence b(H)=H+1. This is a separate family for each H, not one language with superpolynomial lower bound.

Given any explicit candidate verifier pair D, a symbolic counterexample formula asks for x,b with F_H(x)=b and forall w NOT V_b(x,w) (missing correct exit), or F_H(x)=b and exists w V_(1-b)(x,w) (unsound exit). Either predicate is in Sigma_4 by merging leading existential x,b,w and terminal universal witness check into the canonical prefix, with padding to fixed witness length. A disjunction of the two uses a leading branch bit; preserves dependencies. If the verifier is sound and L+u<M, a missing exit exists on at least M-L-u+1 active addresses. For arbitrary verifier of L+u<M, at least one of the two counterexample types exists. No need to test each route separately: projections aggregate every admitted route. Constructively locating an address costs paid PH evaluation; not a constant-cost symbolic oracle.

## 3. MARKED P=NP contradiction attempt only
Assume P=NP, fix one uniform ordinary deterministic multitape SAT algorithm with time O(Q^p) for full encoded Q, one arbitrary finite p>=1. Set B=N+M+R+2 with R actual candidate encoding length. The canonical matrix and counterexample tests have a fixed deterministic polynomial construction/check exponent in B; choose a conservative c0=20 (naive scans, polynomial gate decoding, witness bank, Pascal integer sums, all addresses and indexing). With a=max(2,ceil(p)), c_(i+1)=4a c_i+4, repeated paid Cook tableaux and SAT calls yield a conservative decision cap O(B^c4) and max query length O(B^c4) for the four-block test, on fixed multitape bit model. Prefix tests for x and b require at most m+2 calls to recover an exact counterexample address/label and type; a concrete wrong witness, if desired, requires further at most O(R) prefix tests. Charge all such tests, including rejected prefixes, construction, routing, decoding, communication, bit costs. With acquisition time A and peak S_A for candidate D, time soft-O(A+(m+R+2) B^c4), peak writable S<=soft-O(S_A+B^c4), CM<=(T+1)(S+1), ordinary fixed-multitape circuit simulation O((T+N+R)^2). S includes retained candidate data; input occupancy if charged add N+R. Same-run caps, no independent minima. M=N^(H+1+o(1)), hence even this explicit counterexample mechanism has hardness-dependent costs.

A bounded-horizon network with witness-selected routes can be compiled into V_0,V_1 by checking a complete guessed route and all transitions, rejected invalid routes included; original x, full witness length R_w, and actual worst-case verifier time V on every padded branch give ordinary gate cap soft-O((N+R_w+V)^2). All ordinary SAT calls inside V use the fixed solver with paid cost sum Q_i^p, all query generation, NO answers, routing, advice and state charged. A purported branch verifier with a common exponent d for its witness length and total time has code length soft-O(N^(2 max(1,d))) on active slice. For H+1>2 max(1,d), exact sound exits cover vanishing fraction, even granting arbitrary witness choice. This is conditional only in the compilation of SAT calls; theorem (1) itself unconditional. A source-aware network may instead spend larger resources or operate on an explicit QSAT encoding whose length grows with H. Qualitative collapse gives fixed-H polynomial evaluation, not uniform exponent d independent of H. If b(2h)<=b(h)+A(p) were proved for this canonical family it would contradict b(H)=H+1 for h>A(p), but no such recurrence derived. End marked assumption.

## 4. Executed finite check (Python 3, standard library)
Fixed eight verifier pairs with 3-bit prefix codes, two witness bits, four active bits. The following enumerates all 65,536 labels, tests all 524,288 code/table pairs. This tests probability/accounting, not asymptotic circuit bounds. Dictionary fixed in advance, not a compression claim for arbitrary circuits.

```python
from itertools import product
from math import comb
m=4; M=1<<m; mask=(1<<M)-1
vs=[lambda x,w:(w[0]&x[0],w[1]&(1-x[0])),lambda x,w:(0,w[0]&x[1]),lambda x,w:(w[0]&x[2],w[1]&x[3]),lambda x,w:(w[0]&(x[0]^x[1]),w[1]&(1^(x[0]^x[1]))),lambda x,w:(w[0]&x[0]&x[1],w[1]&x[2]&x[3]),lambda x,w:(w[0],0),lambda x,w:(0,w[1]),lambda x,w:(w[0]&x[0],w[1]&x[0])]
P=[]
for f in vs:
    p=[0,0]
    for i,x in enumerate(product(range(2),repeat=m)):
        for w in product(range(2),repeat=2):
            for b,val in enumerate(f(x,w)):
                p[b]|=int(val)<<(M-1-i)
    P.append(tuple(p))
L=3;u=2;good=0;bad_per=[0]*len(P);checks=0;bad_sound=0
for t in range(1<<M):
    ok=True
    for i,(a,b) in enumerate(P):
        c=(a&b).bit_count(); single=(a^b).bit_count()
        wrong=((a&t)|(b&(~t&mask))).bit_count(); z=wrong-c
        v=(1<<(L+u))*sum(comb(single,j) for j in range(z+1)) <= (1<<single)
        bad_per[i]+=v;ok &= not v; checks+=1
    if ok:
        good+=1
        for a,b in P:
            if ((a&t)|(b&(~t&mask)))==0 and (a|b).bit_count()>=L+u:bad_sound+=1
assert good>=3*(1<<M)//4 and max(bad_per)<= (1<<M)//(1<<(L+u)) and bad_sound==0
print(good,checks,bad_per,bad_sound)
```
Observed 61363 good tables, 524288 comparisons, per-code violations [697,256,256,697,1024,697,697,0], zero sound-bound discrepancies.

## 5. Audit, registry candidate, first OPEN
Delta extracts complete ordinary route verifiers, Sigma proposes existential certificates, Theta shares code/route DAG, Pi checks both polarities and conflicts, G generates aggregate symbolic counterexample predicate, CLOCK charges actual execution and full code. A fixed finite menu may have an inexpensive successful path for some inputs; this theorem rules out universal sound small-verifier coverage on a fixed-H canonical family, even with free existential path selection. It does not contradict K4-GM1: its all-input success hypothesis still needs proof.

Cai-Watanabe (https://doi.org/10.1137/S0097539703422716) supplies fixed-H Sigma2 hard languages, evaluator exponent H^2+H; our simpler Sigma4 construction addresses coverage. FLMV (https://doi.org/10.1145/1101821.1101822) simultaneous deterministic random-access bounds for c<golden ratio with corresponding small space. DvM (https://doi.org/10.4230/DagSemProc.06111.20), visually checked pp7-9, Eq3-4 Lemma5 Theorem7, implies explicit-QSAT forbidden region tau+(k-1)sigma<k via bit-local padding and opposite-polarity diagonalization in compatible model. No actual unrestricted crossing: static code bound and explicit counterexample search do not establish simultaneous sublinear workspace. Counting is insensitive to replacing finite-basis codes by suitably charged oracle codes; explicit ordinary SAT implementation unrolling is model-specific but no nonrelativizing bridge. Natural-proofs (https://eccc.weizmann.ac.il/report/1994/010/) property large and useful against small codes; unconditional polynomial constructivity on truth tables not established (Bad is Sigma2); under the marked collapse constructivity is relative to full table length, no cryptographic premise. Algebrization (https://eccc.weizmann.ac.il/report/2008/005/) bypass not established. No ETH/SETH, FP=#P, or cryptographic hardness. Actual unrestricted forbidden-region entry NONE.

Proposed registry ID RLB-SCC-CONFLICT-COVERAGE: unconditional prefix-free ordinary existential verifier-pair code D of length L; on a common canonical table (Sigma4 AND Pi4 at fixed H, M=Theta_H(N^(H+1))) with exit support s, conflict c, wrong-address werr, (1) and (2), sound support <L+2. Quantifies all codes simultaneously. Conditional paid SAT compilation only under marked p. Exact counterexample extraction polynomial for each fixed H, costs depend on H. Finite test as above, independent reconstruction requested. Registry integration requested via #328; no shared file overwritten.

First OPEN: derive from fixed p ordinary solver an h-independent decision-specific resource contraction that does not merely provide a small certified route verifier; or a faithful all-input explicit QSAT compiler with simultaneous caps below DvM. No proof closure.
