# CDE-1 | Causal dominance certificates for K4 geometric escape
2026-12-01 21:25 Pacific | K4 Escape Lemma | PROVED WITH SCOPE (elementary identities, no priority claim); conditional acquisition; P vs NP OPEN.

Intake: AGENTS.md, research/coordination/CURRENT_HANDOFF.md, revised pvsnp alternation-squeeze manuscript first 85 lines, CSEC-1 commit d727ecb2, recent 12 commit metadata, CRQ-1 and SPCR-1 from conversation. External reviewer/Drive intake incomplete. No native benchmark IDs (abstract quantified Boolean games). No public release.

## 1. Exact comparison game (unconditional)
For two explicit Boolean matrices F,G with the same remaining chronological prefix P=Q1 z1 ... Qv zv, let V_P(F) and V_P(G) be their game values in {0,1}. In a coupled game, maintain separate histories u and w. At an existential position of P the adversary chooses u_i in F, then the controller chooses w_i in G. At a universal position the adversary chooses w_i in G, then the controller chooses u_i in F. The controller wins exactly when F(u)<=G(w).

The controller has a winning strategy iff V_P(F)<=V_P(G). Proof: if F has value zero, use a winning universal counterstrategy for F to enforce F=0; if G has value one, use a winning existential strategy for G to enforce G=1. Either suffices. In the only remaining case F has value one and G zero; the adversary simultaneously uses a winning existential strategy of F and universal counterstrategy of G. Both obey their own original histories and enforce F=1,G=0, against any controller. Thus no false positive or false negative. At each prefix block the adversary may choose the complete block before the response (same-owner moves in the original game), but never future blocks.

Equivalent recursion: at an existential variable compare every F cofactor against at least one G cofactor; at a universal variable compare every G cofactor against at least one F cofactor. Base compares leaf bits. This is an exact dominance test, not necessarily a low-cost test. Full causal bijection or residual function equality is unnecessary. Example P=exists z, F=1, G=z, equal game values; no bijection of z makes F<=G pointwise, but choose G's move 1. CRQ bilinear terminal examples similarly allow value-specific comparisons.

## 2. Explicit certificate and guarded elimination (unconditional)
A certificate is a causal ordinary Boolean multioutput circuit producing each controller response from adversarial moves revealed so far (earlier controller responses can be shared). Use gate DAGs or one circuit per move with charged combined encoding. Check causal dependencies syntactically, then substitute both histories into the ordinary gate matrices. There is one violation miter F(u) AND NOT G(w) over free adversarial bits, plus any free earlier parameters. Tseitin encode the miter and require the output 1. A supplied certificate is valid iff that SAT instance is UNSAT. No future-dependent responses. Circuit sharing is counted once, gate inputs and output indices explicitly encoded; there is no free oracle answer.

For a variable x with earlier history a and tail prefix P, write F0,F1 for its cofactors. For existential x, if one can certify V_P(F_(1-d)(a,.))<=V_P(F_d(a,.)) for every a, remove x and substitute x=d(a). For universal x reverse the inequality. The guard d may be an explicit circuit of earlier history, selected prior to tail moves. Verify all earlier histories with the same violation miter (include guard gates in both matrices). Taking max/min gives exact equality for every a, hence the entire earlier quantified prefix remains correct. No strategy for the deleted move needs to be acquired after future choices. This is a sound nonlinear/polarity-sensitive escape rule.

## 3. Marked P=NP attempt: paid synthesis
Assume P=NP and fix one uniform ordinary deterministic multitape SAT solver of time O(Q^p) for encoded query length Q, finite arbitrary p>=1. Let R>=N be a constructible bound on total explicit encoded candidate data in one round (current state, replacement, guards, causal certificate, potential/routing metadata). Require deterministic syntactic checks and potential test in O(R^3) time via naive scans. Miter has encoded length <=O(R^2), and construction/check time <=O(R^3), when all substitutions are wired as shared ordinary DAGs and both complete matrices are included. Same SAT solver verifies it in O(R^{2p}+R^3). Let d=ceil(3p+4). A candidate-validity test, including failed checks, takes O(R^d). To synthesize a bounded candidate, existentially guess its bits and encode this deterministic verifier by an explicit ordinary Cook tableau, using the same SAT solver again. Conservatively query length and construction time O(R^{4d}); use at most O(R) calls to reconstruct a candidate bit by bit or determine none exists. Prefix constraints and failed trials charged. Time per round O(R^{1+4dp}), peak space <=same, CM<= (T+1)S. No free verification or oracle outputs. This is intentionally loose, not an optimal exponent claim.

If a proposed set of four kernel escape rules has a single uniform candidate verifier of this form, guarantees a correct terminal for zero potential, and guarantees at every nonterminal reachable state a certified replacement decreasing integer potential by a constant factor (initial <= N^c, constant c), then O(log N) successful rounds suffice, plus final terminal evaluation. With R=N^a, a fixed, and terminal evaluation within the same time budget, a conservative simultaneous serialized ledger is T=O(log N * N^{a(1+4dp)}), S=O(N^{a(1+4dp)}), CM<=(T+1)S, and ordinary nonuniform circuit gates O((T+N)^2) by explicit step unrolling. Account for four-way selection in the candidate bits, failed searches, communication, decoding, CLOCK, bit operations, and no free input-dependent advice. If no candidate found, report failure; no correctness/completeness asserted on uncovered instances. Geometric potential decrease and a uniform size bound are independent hypotheses; not derived from P=NP.

## 4. Exact obstruction to using semantic dominance as a free exit
Setting F=1 and G arbitrary under P gives V_P(F)<=V_P(G) iff the QSAT instance G is true. Therefore unrestricted existence of any (not necessarily small) winning comparison certificate is exactly as hard as QSAT on this special case, by a linear-overhead reduction preserving original quantifier blocks. This is a complexity reduction, not a time exponent lower bound. A polynomially bounded certificate for every true case uniformly in unrestricted depth, with polynomial-time deterministic verification under the marked P=NP assumption, would put general TQBF in P and imply PSPACE=P; that is not a known contradiction. For each fixed depth k, P=NP does imply polynomial-size winning strategies: use polynomial-time residual fixed-depth QSAT decision to select winning moves, simulate this uniform policy by circuits, and share it. The exponent can depend on k. It gives neither a common exponent nor the existence of any strictly smaller equivalent state. A certificate's existence and acquisition must not be conflated.

## 5. Squeeze and barriers
Primary Diehl-vM https://doi.org/10.4230/DagSemProc.06111.20 printed pp.7-9 Eq(3)-(4), Lemma 5, Theorem 7 visually inspected. For compatible unrestricted QSAT_k, simultaneous tau+(k-1)sigma<k is excluded, via quasilinear bit-local virtual reduction, appropriate terminal matrix polarity and opposite-polarity diagonalization. FLMV https://doi.org/10.1145/1101821.1101822 excludes c<phi with corresponding small positive space exponents; our ledger has no such simultaneous space guarantee. Even a uniform geometric time exponent alone would not enter these regions. Kannan/Cai-Watanabe https://doi.org/10.1137/S0097539703422716 fixed-polynomial lower bounds at level 2; KPS-1 has b_*(h)=h+1 at level 3 for a separate canonical family. The additive bound b(2h)<=b(h)+A(p) would yield O(log h) and contradiction. Our gate bound would only help if a bounded-cost route applied directly in original evaluator length to that family; expanded QBF length is not free. h and k independent.

Ordinary explicit gate miter is a source-dependent implementation, not a nonrelativizing separation. Comparison-game identity itself relativizes, and opaque oracle gates cannot be encoded into ordinary SAT without an implementation. This is not a useful general circuit-hardness property in the Razborov-Rudich sense; no algebrization bypass established. No ETH/SETH, FP=#P or cryptographic premise.

First OPEN: derive from the actual fixed-p SAT implementation a common certificate/representation bound AND certified strict potential decrease for every unresolved target state, with genuinely subcritical same-run deterministic resource caps (or additive circuit exponent contraction directly for the hard evaluator). Actual unrestricted forbidden-region entry NONE. No new numerical lower bound or registry change; complexity reduction and structural lemma only. Independent review requested.

## 6. Reproducible executed test
All 525,348 pairs of Boolean functions/prefixes through 3 variables (including zero variables) checked against the recursive comparison predicate. Zero failures. Test code:
```python
from functools import lru_cache
from itertools import product

def halves(f,n):
    m=1<<(n-1)
    return f & ((1<<m)-1), f>>m
@lru_cache(None)
def val(f,p):
    if not p: return f
    a,b=halves(f,len(p))
    v=(val(a,p[1:]),val(b,p[1:]))
    return max(v) if p[0]=='E' else min(v)
@lru_cache(None)
def sim(f,g,p):
    if not p: return f<=g
    a,b=halves(f,len(p)),halves(g,len(p))
    tail=p[1:]
    if p[0]=='E':
        return all(any(sim(x,y,tail) for y in b) for x in a)
    return all(any(sim(x,y,tail) for x in a) for y in b)
count=0
for n in range(4):
    for p in map(''.join,product('EA',repeat=n)):
        for f in range(1<<(1<<n)):
            for g in range(1<<(1<<n)):
                assert sim(f,g,p)==(val(f,p)<=val(g,p))
                count+=1
print(count)
```
