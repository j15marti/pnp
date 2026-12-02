# ASR-1/2: exact sparse recovery and quantifier squaring
2026-12-01 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE / CONDITIONAL / COMPUTATIONAL | P vs NP OPEN. Independent review requested.

## Intake
Read main AGENTS.md and the recent CWE-1 and RIG-1 notes (2026-12-01_1827_CASCADE_WEIGHTED_ESCAPE_COVER.md and 2026-12-01_1824_RIG_FORCED_RESPONSE_GLUING.md), plus the relevant registry entries including RLB-075 and the prior native forced-ANF examples. CURRENT_HANDOFF.md at root returned 404. No external reviewer result imported; no native reduction or benchmark claimed. This is a distinct output-sensitive coefficient-recovery result and a one-variable quantified exponent-squaring obstruction, not a claim that dense ANFs are new. Original explicit source bit length is N; n is a hard-language input length only when stated.

## ASR-1: exact sparse multilinear recovery
Let C be an explicit ordinary Boolean circuit on m input bits, encoding N>=m, f:{0,1}^m->{0,1}. The unique integer multilinear representative P_f=sum_{A subset [m]} c_A prod_{i in A} x_i has c_A=sum_{B subset A}(-1)^(|A|-|B|) f(1_B), so |c_A|<=2^|A|, with O(m+1) signed bits. The same triangular representation exists over GF(2). Let s count its nonzero monomials, and supply a cap L>=0 (not a promise). Under the marked assumption P=NP, fix one arbitrary uniform deterministic multitape SAT solver of time O(M^p), p>=1.

Start P=0. Check satisfiability of the explicit Boolean disagreement predicate C(x)!=P(x) over integer arithmetic (not just modulo a prime). If UNSAT, return P. If SAT and L terms already recovered, return DECLINE. Otherwise find an inclusion-minimal support A with f(1_A)-P(1_A)!=0: use a sequence of m prefix SAT queries, choosing zero if any disagreement extends that prefix, otherwise one. The lex-first disagreement is inclusion-minimal: a strict subset would first differ by changing a selected one to zero, contradicting that prefix query. Let R=P_f-P. Since R(1_B)=0 for every proper subset B of A, triangular inversion gives coefficient R_A=R(1_A)!=0. Inductively P contains only exact distinct coefficients of P_f, so this is a new coefficient; add it. All recovered coefficients are exact. After s additions there is no disagreement. If cap L<s, exactly L additions and a final positive mismatch prove that more than L terms are needed; a decline is not a false Boolean answer. No counting oracle or free coefficient summation is used.

For q<=min(s,L) recovered terms, each monomial is evaluated by <=m AND gates and a signed accumulator of O(m+log(q+1)+1)=O(m+1) bits (since q<=2^m), including intermediate partial sums, suffices. Comparison with C uses O(N+(q+1)(m+1)) gates, binary-index Tseitin encoding costs soft-O(M_q), M_q=N+(q+1)(m+1). Building this explicit SAT query, substituting prefix literals and evaluating the found point are charged. At most (q+1)(m+1) SAT calls, including failed prefixes and final test. A conservative uniform bit implementation time soft-O((q+1)(m+1) M_q^p), with polynomial log factors in the query size and sequential tape scans for indexing; ordinary circuit evaluation and query production can be implemented by explicit topological ordering / oblivious sorted-wire scan in soft-O(M_q) random-access bit operations. On a multitape machine, to avoid assuming this implementation is quasi-linear, allow O(M_q^2 polylog M_q) query preparation/evaluation, giving the safe multitape bound soft-O((q+1)(m+1) M_q^max(2,p)). Workspace <= soft-O(M_q+S_SAT(soft-O(M_q))) for a straightforward explicit ledger with sequential buffers; if no workspace bound for SAT is known use S<=T or the corresponding per-call time bound (plus buffers). CM<= (T+1) S, in the same charged run. No claim of sublinear space. A degree promise d permits smaller coefficient bits O(d+1), but does not itself bound s. All retained support indices, coefficients, failed tests, exact decoding, and gate construction charged. On GF(2) use XOR instead of integer sums and the same proof. This is an output-sensitive conditional algorithm, not an assumption that the output is sparse.

### One quantified block (safe uniform overhead)
For g(x)=Q_u C(x,u), Q either exists or forall, replace the disagreement test with: exists x extending prefix such that g(x)!=P(x). The deterministic inner verifier fixes x, evaluates P exactly and uses the fixed SAT solver on C(x,u) (or its negation). On a multitape machine conservatively take inner time soft-O(M_q^a), a=max(2,p), including query production. The accepting computation of this verifier can be encoded by an explicit O(T^2 polylog T) Cook-Levin tableau with x existentially guessed and prefix fixed; a uniform construction using nested sequential scans and indexed local constraints takes soft-O(T^2) time (one pass over all time/cell coordinates with binary counters). The outer SAT call then costs soft-O(M_q^(2ap)). This is a safe bound, not an optimized alternation-trade theorem. After recovering a sparse exact polynomial, compile it into an ordinary Boolean circuit: since the output is Boolean, evaluate modulo 2 by XORing AND monomials whose coefficients are odd. For s terms of degree <=d, at most O(1+s(d+1)) gates. Uniform query/decoder bit cost included above. This permits exact successive innermost-block elimination only if each resulting representation has affordable size; no reordering of dependent quantifiers. One-block solver does not establish a common exponent across k.

## ASR-2: one-variable exact expanded-form squaring (unconditional)
Let d>=1, r=2^d, x,y disjoint d-bit blocks, f(x)=prod_i(1-x_i), g(y)=prod_i(1-y_i). Define H(z,x,y)=(1-z)f(x)+z g(y) on Boolean inputs, i.e. an explicit 1-bit mux. The unique expanded multilinear form of H has exactly 3r-2 monomials: f contributes r, the z-tagged difference g-f has 2(r-1). Both branches have r monomials. Eliminate z:
 forall z H = f*g, exactly r^2 monomials;
 exists z H = f+g-f*g = 1-(f-1)(g-1), exactly 1+(r-1)^2 monomials.
All nonzero coefficients are +/-1, including over GF(2) after reduction. Thus a single quantifier bit can square the necessary explicit monomial count, with no large coefficient or degree issue. H and both outputs have O(d) ordinary Boolean and factored arithmetic gates. The lower bound only applies to exact expanded polynomials in the original x,y coordinates; a factored DAG, alternative basis, or direct circuit avoids it. The unpadded source has encoded N=O(d log(d+2)), giving an exponential output record count 2^Omega(N/log N). For an exponent-scale version choose arbitrary fixed integer h>=1, scale n growing, d=h floor(log_2 n), and explicitly pad the source by Theta(n) redundant identity gates (do not charge these as essential complexity). Now original encoded N=Theta(n log n), degree O(h log N), coefficients unit magnitude, input expanded count N^(h+o(1)) and output N^(2h+o(1)). Hence no recurrence adding a fixed exponent overhead to the input expanded-form exponent is valid uniformly in h even for one quantified bit. This is a representation obstruction, not a refutation of a circuit-complexity recurrence b(2h)<=b(h)+O(1) for a Kannan family. h here is a tunable representation exponent, not PH level or established circuit hardness.

## Circuit and simultaneous time-space tests
For each fixed hardness h, Kannan gives L_h in Sigma_2^p intersect Pi_2^p not in SIZE(O(n^h)), hence infinitely many hard lengths. If its exact integer or GF(2) multilinear polynomial on the original n language input bits has s_h terms of degree d_h, then C(L_h|n)<=O(1+s_h(d_h+1)) by reduction mod 2 and direct gates. In particular on hard lengths s_h(d_h+1)=Omega(n^h); if s_h=n^(b_h+o(1)), d_h=n^(e_h+o(1)), b_h+e_h>=h with e_h<=1 (use d_h+1). No assumption on discovery for the nonuniform bound. A hypothetical sublinear-in-h exponent for expanded output would contradict Kannan; P=NP alone gives no such sparsity, and ASR-2 explicitly defeats naive universal sparse closure. Do not conflate original language input n with expanded QBF encoding N=n^(a_h+o(1)).
For full QSAT_k in matching DvM random-access model, k>1, for every c<k there is d(k,c)>0 excluding simultaneous time N^c and workspace N^d(k,c); in particular subpolynomial space and time exponent strictly <k are excluded. The FLMV 2005 SAT theorem separately excludes c<golden ratio with corresponding small space. Our explicit term ledger and queries need not have subpolynomial space; a polynomial-time SAT assumption does not supply this. No actual forbidden-region entry; no simultaneous resource minima combined from distinct implementations.

## Barrier and K4 routing
G can try the capped sparse procedure with a hard CLOCK budget; Delta orchestrates prefix search, Sigma proposes discrepancy witness, Pi checks exhaustion through compiled SAT, Theta evaluates exact arithmetic and parity decoder. On cap failure keep original representation and route to a factored circuit or other kernel; charge all failed calls and buffers. A compact algebraic DAG can have exponentially dense expansion, and exact Boolean quantifier identities alone do not guarantee compact post-elimination DAGs. Minimal-support recovery uses Boolean evaluations and SAT encodings; the triangular argument also works for arbitrary oracle functions with an appropriate disagreement oracle. Arithmetization identities and sparsity alone therefore do not establish an indispensable nonrelativizing contraction. Algebrization audit: giving an oracle its low-degree extension does not supply a sparse explicit coefficient list; no general transfer from Boolean SAT to efficient off-cube evaluation is established. Natural proofs: density/high degree is not useful against all small Boolean circuits (ASR-2 gives small-circuit counterexamples), so no Razborov-Rudich useful property is obtained and no pseudorandomness assumption used. First OPEN: prove that for arbitrary fixed p under P=NP, all relevant hard-language inputs / full QSAT residuals have either a compact exact *factored* continuation with efficiently checked causal compatibility, or some other certified bounded-horizon escape with a common charged exponent. The present theorem is a positive scoped acquisition mechanism plus a falsifier of its universal expansion closure.

## Reproducible exact test
Executed JS exhaustive test, all Boolean functions on m=0..4 variables (65,814 functions, 653,947 recovered nonzero coefficients, 1,050,698 final coefficient comparisons); also d=1..8 both quantifier polarities (16 cases), zero assertion failures. This uses exhaustive disagreement search as a finite reference, not an implemented hypothetical polynomial SAT solver. Python equivalent checker below, no dependencies:
```python
def mobius(a, m):
    a = a[:]
    for i in range(m):
        for x in range(1 << m):
            if x & (1 << i):
                a[x] -= a[x ^ (1 << i)]
    return a

def recover(f, m):
    r = f[:]
    out = [0]*len(f)
    terms = 0
    while True:
        cand = [x for x,v in enumerate(r) if v]
        if not cand:
            return out, terms
        for i in range(m):
            zero = [x for x in cand if not (x & (1 << i))]
            cand = zero or [x for x in cand if x & (1 << i)]
        a = cand[0]
        assert out[a] == 0
        out[a] = r[a]
        terms += 1
        for x in range(len(f)):
            if x & a == a:
                r[x] -= out[a]

def main():
    functions = terms = checks = 0
    for m in range(5):
        M = 1 << m
        for t in range(1 << M):
            f = [(t >> x)&1 for x in range(M)]
            p, k = recover(f, m)
            assert p == mobius(f, m)
            functions += 1; terms += k; checks += M
    print(functions, terms, checks)
    for d in range(1,9):
        mask = (1 << d)-1
        for universal in (True,False):
            f = []
            for x in range(1 << (2*d)):
                a,b = (x & mask)==0, (x >> d)==0
                f.append(int(a and b if universal else a or b))
            c = mobius(f, 2*d)
            assert all(abs(v)<=1 for v in c)
            assert sum(v!=0 for v in c) == ((1 << (2*d)) if universal else 1+mask**2)
    print("16 squaring checks passed")
if __name__ == "__main__":
    main()
```

References: Kannan (1982), https://hdl.handle.net/1721.1/149016; Diehl and van Melkebeek (2006), https://doi.org/10.1137/050642228; FLMV (2005), https://doi.org/10.1145/1101821.1101822; Aaronson and Wigderson (2008), https://eccc.weizmann.ac.il/report/2008/005/. No ETH/SETH or FP=#P. Registry ID proposed RLB-ASR-QUANTIFIER-SQUARE (distinct refinement of prior dense expanded-form examples). P vs NP remains OPEN.
