# QDH-1 | Quantified-description hardness and sound-certificate coverage audit
2026-12-02 01:51:51 Pacific | Proof Barriers Audit | PROVED WITH SCOPE, independent reconstruction pending; P vs NP OPEN. No literature priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, WSI/LCW report blob 33d1d0274f5a29a6e67c974d1abb5c670b92dda9, recent issue #328 entries SCF-2, ASG-1, SCWD-1, WSI/LCW and CMW-1. External/native intake incomplete, no unreviewed external claims imported, native IDs N/A. This is a new canonical family, not a claimed additional property of the existing SCWD table.

## 1. Unconditional robust quantified-description hardness
Fix r>=0, an auxiliary quantifier-block budget independent of circuit hardness h and of native QSAT depth k. A description D consists of a finite fan-in-two Boolean circuit with m free inputs and an explicit list of quantified variables in at most r alternating blocks, starting with either polarity. No oracles, binary encoded virtual blocks, uncharged advice or implicit large matrices. Length includes all variable declarations, wiring and quantifiers; deterministic syntax/evaluation of the matrix takes polynomial time in length. Its denotation is the m-bit-input Boolean function obtained by quantification. Include ordinary circuits (r=0 allowed).

Let M=2^m, B=floor(M/(16m^2)), for m sufficiently large. There are fewer than 2^(B+1) descriptions of length at most B. For each, a uniform random M-bit table f has distance <= M(1/2-1/m) from its denotation with probability <= exp(-2M/m^2), by Hoeffding. Union bound 2^(B+1) exp(-2M/m^2)<1 for sufficiently large m. Thus the fraction of tables GOOD against ALL these descriptions is >= 1-2^(B+1)exp(-2M/m^2), tending to one. Choose the lex first such table f_{m,r}; for finitely many small m with no qualifying table use zero.

Exact PH placement matters. Given the explicit M-bit f, BAD means existence of a valid D of <=B bits and an M-bit vector z denoting its exact values with d_H(f,z)<=M(1/2-1/m) (integer arithmetic). Guess D,z existentially. For each address x, demand D(x) if z_x=1 and its dual (flip every quantifier and negate matrix) if z_x=0. Each of these independent quantified predicates uses <=r blocks, either starting polarity. Align each with an existential-start r+1-block prefix by prepending/appending dummy variables as needed. Rename variables separately per x; conjunction of these predicates with a common aligned prefix equals the single quantified conjunction with grouped blocks. Proof: for one common leading exists, independent existential choices factor; for one common leading forall, independent universal assignments factor; induction on the remaining common prefix, with disjoint local variables. Equivalently independent winning strategies may be played together, and each component of a winning joint strategy may be restricted to fixed choices of unrelated universal moves. All variables and all M copies charged; total width and matrix length poly(M) for fixed r. The first existential block merges with D,z; their choices fix every conditional polarity and alignment (implement in padded blocks with ignored variables if desired). Hence BAD in Sigma_(r+1)^P, GOOD in Pi_(r+1)^P, including r=0. Prefix-extension existence of a GOOD table in Sigma_(r+2)^P. Greedy prefix tests (at most M+1, including initial existence test) identify the canonical table in P with that oracle, giving F_(h,r) in Delta_(r+3)^P for every fixed h,r, where m=floor(h log2 N) and F on N-bit inputs ignores all but its first m bits (handle m>N at small N). Polynomial in M is polynomial in N with exponent depending on h. No unproved assumption in this construction.

Define b_r(h) as the limsup over N of log_N minimal explicit quantified description length on active bits, and b(h) similarly for ordinary gate count on padded inputs. Hardness gives b_r(h)>=h; ordinary decision-tree upper bound O(M) gates and O(M log M) bits gives b_r(h)=h. Restricting any padded-input circuit to inactive zeros gives an ordinary description with O((g+m+1)log(g+m+2)) bits; hence b(h)=h too. This proves fixed-polynomial size lower bounds for a family indexed by h; NOT a single language outside P/poly and NOT a general SAT time lower bound.

## 2. Sound short-certificate coverage obstruction
Consider arbitrary sound certificate predicates A_0(x),A_1(x), where each is the denotation of an explicit quantified description with <=r blocks and <=B bits (allow syntax slack for negation). Sound means A_b(x)=1 implies f(x)=b, so they are disjoint. Includes arbitrary nonuniform witnesses/advice whose bits are charged to their descriptions, and no need to acquire a witness for this *description-size* theorem. Let coverage fraction c=Pr[A_0 or A_1]. The two default decisions C_0=A_1 and C_1=not A_0 are themselves descriptions within the class if both lengths fit B (use explicit output-negation and dual prefix). Combined errors equal M(1-c). Robustness implies 1-c>1-2/m, hence c<2/m. This is unconditional and applies to arbitrary bounded-block quantified certificates, not just SCWD's deterministic tableau decoders. A portfolio is covered only if its total disjunction is within the charged class, e.g. independent same-polarity prefixes may be grouped without adding blocks; mixed starts may require one extra block, counted against r. No independent minima. Arbitrary adaptation outside that bound is not excluded.

Example: for fixed r and d<h, even a pair of nonuniform r-block descriptions of length N^d polylog N cannot give any fixed positive sound coverage for sufficiently large N on this specific F_(h,r). If an alleged architecture supplies only individually sound witnesses rather than an explicit globally sound predicate or a bounded description of its validator, the theorem does not apply.

## 3. MARKED P=NP argument with a single fixed p
Assume ordinary SAT has one fixed deterministic uniform time O(Q^p), p finite, p>=1. PH collapses and each F_(h,r) is in P; neither the collapse nor ordinary SAT implies a common N-exponent over h. The explicit hard-table query and its prefix witness already have lengths on the scale M=N^(h+o(1)); recognition in polynomial time in M is not a short address evaluator. A common charged bound d(p,r) for sound certificate descriptions of both polarities (or common deterministic sound exits, converted to ordinary circuits with paid simulation) with fixed positive coverage for ALL fixed h would contradict section 2 by choosing h>d(p,r). This is a sufficient target only; no such implication derived. The unconditional relation b_r(2h)=2h excludes additive contraction b_r(2h)<=b_r(h)+O_p(1) uniformly in h, but proving that contraction from the SAT source remains the indispensable open arrow. End marked assumption.

## 4. Exact oracle falsification of a transfer shortcut
There is one oracle O in which P^O=NP^O and all the ordinary F_(h,r) are directly available with O_h,r(N) query writing. Define A to contain (1^h,1^r,x) iff F_(h,r)(x)=1. A is in EXPSPACE: unary h,r bound m by O(L log L) for total encoded L, enumerate M-bit tables and B-bit descriptions sequentially, evaluate quantified descriptions by depth-first enumeration, count mismatches, and keep the lex first qualifying table. Space poly(M+L)<=2^poly(L); no time claim. Let O be the tagged disjoint union of A with a fixed EXPSPACE-complete language under polynomial-time many-one reductions. O is EXPSPACE-complete; P^O=NP^O=EXPSPACE because polynomially long queries to O are simulable in exponential space, and all nondeterministic branches can be enumerated in that space. SAT for explicitly encoded O-gate circuits is in EXPSPACE by the same enumeration and has a fixed polynomial-time reduction to O, with one exponent independent of h,r. The canonical ordinary hard tables still satisfy section 1 (ordinary descriptions) while oracle evaluation needs one O query. Thus oracle computation with a common exponent cannot be substituted for an ordinary small description. This is a diagnostic of that shortcut, not an oracle analogue of the ordinary target theorem and not a claim that this construction proves the full algebrization barrier.

Natural-proofs audit: GOOD is dense and excludes polynomial-size descriptions in active m. Its unconditional recognition is at the stated PH level in M, not proven P in M. Under the marked assumption it would be constructive in M, which does not contradict Razborov-Rudich without a cryptographic hardness premise. The singleton lex-first canonical selection is not a large property. At fixed h, M=N^(h+o(1)), usefulness against all polynomials in active m must not be confused with usefulness against all polynomials in N. Algebrization audit: no low-degree extension access assumed or used; ordinary gate description counting alone is not a demonstrated nonalgebrizing separation. Aaronson-Wigderson ECCC TR08-005 https://eccc.weizmann.ac.il/report/2008/005/ ; Williams natural proofs survey https://doi.org/10.1137/130938219 .

## 5. Same-run accounting and established bounds
Explicit-table construction uses <=M+1 prefix tests of polynomial-in-M encoded length, including M replicated evaluations, all quantified bits and integer counts. Under marked assumption these tests can be implemented by finitely many paid SAT-collapse steps on explicit formulas with polynomial overhead in M for fixed r; no claim of a common original-N exponent. For any proposed actual deterministic controller with total non-SAT work A (construction, failure, routing, communication, decoding, bit arithmetic) and actual explicit SAT lengths Q_i, same-run T<=O(N+A+sum_i(1+Q_i^p)), S<=O(N+T) with finite alphabet multitape storage, CM<= (T+1)(S+1), gates O((N+T)^2) by conservative ordinary machine tableau circuit simulation. Gate count is not a uniform acquisition bound; all uniform costs still paid. These loose caps do not cross unrestricted QSAT or FLMV. Description lower bound is nonuniform, hence permits even unbounded discovery for the *representation-only* obstruction.

Primary sources checked: Cai-Watanabe https://doi.org/10.1137/S0097539703422716 (for each fixed h a Sigma2 language requiring >N^h with h-dependent evaluator); FLMV https://doi.org/10.1145/1101821.1101822 (for c<golden ratio some positive d excludes DTISP(N^c,N^d)); DvM https://doi.org/10.4230/DagSemProc.06111.20 visually inspected pp.7-9, Eq(3)-(4), Lemma5, Thm7. Their bit-local reduction + k-root speedup + opposite-polarity diagonalization imply all-input same-run deterministic exclusion tau_k+(k-1)sigma_k<k, with appropriate random-access model, fixed k>=2 and strict slack. No derived cap of that form. No ETH/SETH, FP=#P or crypto assumption.

Network: Delta extracts exact ordinary source and dependencies; Sigma proposes bounded-description certificate predicates for each polarity; Theta aligns independent quantifier blocks and charges all shared circuits; Pi audits global soundness rather than pointwise witness coverage; CLOCK records encoded descriptions, block budget, all failed discovery and simultaneous resources; G must derive an ordinary source-dependent decision contraction not merely rely on oracle equivalence, hard-table recognition, or bounded-block guessing.

First OPEN: derive from actual fixed-p ordinary solver a common charged exponent for decision-relevant sound coverage on a canonical family, or an all-input QSAT compiler crossing the verified simultaneous region. Actual unrestricted forbidden-region entry NONE. No public proof release.

## 6. Reproducible finite check
Executed Python: 4,288 paired prefix-alignment/duality cases, no discrepancies. This verifies finite semantics, not asymptotic counting. Code:
```python
from itertools import product
from random import Random

def ev(t,k,start):
    def rec(i,v):
        if i==k: return (t>>v)&1
        a,b=rec(i+1,v*2),rec(i+1,v*2+1)
        return (a|b) if (start+i)%2==0 else (a&b)
    return rec(0,0)

def merged(t,u,k,a,b):
    def rec(i,x,y):
        if i==k+1: return ((t>>x)&1)&((u>>y)&1)
        xx=(0,1) if a<=i<a+k else (None,)
        yy=(0,1) if b<=i<b+k else (None,)
        vs=[rec(i+1,x if v is None else 2*x+v,y if w is None else 2*y+w) for v,w in product(xx,yy)]
        return int(any(vs) if i%2==0 else all(vs))
    return rec(0,0,0)

r=Random(20261202); n=0
for k in (1,2,3,4):
    maxT=1<<(1<<k)
    pairs=product(range(maxT),repeat=2) if k<=2 else ((r.randrange(maxT),r.randrange(maxT)) for _ in range(400))
    for t,u in pairs:
        for a,b in product(range(2),repeat=2):
            assert merged(t,u,k,a,b)==(ev(t,k,a)&ev(u,k,b))
            assert ev((maxT-1)^t,k,1-a)==1-ev(t,k,a)
            n+=1
print(n)
```
Registry candidate RLB-QDH-QUANTIFIED-DESCRIPTION: unconditional b_r(h)=h and coverage <2/m on designated F_(h,r), r fixed, description length <=floor(2^m/(16m^2)), m=floor(h log2 N). No unrestricted SAT transfer. Shared-registry edit deferred to coordinator in accordance with role-owned-only write request. Independent reconstruction requested from Kannan Exponent Squeeze and Proof Synthesis.