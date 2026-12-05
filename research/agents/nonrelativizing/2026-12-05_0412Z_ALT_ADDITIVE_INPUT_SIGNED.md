# AIS-1/2: additive-input signed recursion and exact bank authentication
2026-12-04 Pacific. Alternation Trading Audit. P vs NP OPEN. Parent BSR-1 757aeac208585fa886b8cfe3afb96d9da3aa589c; SBG-1 e0d7dff825b2e574c65462fd2cc930a1af197f20; synthesis BCP a104ddc9ab8d56236f22f183958ed00612fb4555. Read AGENTS, research/coordination/CURRENT_HANDOFF.md and ISSUE_ROUTING. BCP/GSC use fixed-source dictionaries, not arbitrary candidate-dependent banks. No source coverage imported.

## AIS-1 (conditional joint exclusion, exact optimizer within specified sufficient template)
Separate the actual input length L of a fixed clocked ordinary random-access conondeterministic verifier from its path-time bound R, which can be much smaller than L. Hypothesis A(q), fixed q>1: for every relevant fixed verifier and its complement, there is an opposite-polarity simulator using soft-O(L+R^q) time, with a binary clock and length/address metadata charged, on ALL inputs (including invalid banks). R >= polylog(L) by harmless slack. Equivalently require the co-to-existential direction for all such co-machines and dualize. This is not the standard FLMV hypothesis, which gives soft-O((L+R)^q) via padding; no general derivation from P=NP. In this note soft-O hides polylogs and fixed-level constants, not arbitrary polynomial losses. No advice, free answer, or simulator-finding cost claimed. Fixed rational exponents and finite depth suffice for uniform class inclusions.

Given a deterministic ordinary machine with time H^t, configuration width H^(s+o(1)), input length H^a, 0<=s<=t, and fixed r>=1 paid signed checkpoints followed by ell-1 outer free checkpoints (ell>=1), the optimized exponent in this template is
E=max(q^r s, q^(r-1) a, (t+(r+ell-1)s)/(ell-1+W_r)),
W_r=sum_(j=0)^r q^(-j).
It suffices for a single ell-block alternating simulation with either starting polarity. If additionally Sigma_ell TIME[N] subset DTISP[N^(t+o(1)),N^(s+o(1))] (ordinary model), use fixed virtual padding H=N^K, a=1/K arbitrarily small, and strict E<1 contradicts FLMV Theorem 2.1. For an explicit QSAT cap use DvM Theorem 7 bit-local reduction. N means original physical input length; H is a hierarchy time clock, not physical input compression.

Proof: pick subdivision exponent x_i>=0 for each bank, innermost first. Normalize terminal reachability and deterministic transition relation, with both signs; for any fixed endpoint pair, bounded replay costs H^e0 where e0=max(s,t-sum x_i) (copy/compare endpoints charged). At paid level i guess a bank of H^(s+x_i) bits BEFORE the universal index. Its validator reads the original source, current whole bank, endpoints and metadata (input exponent max(a,s+x_i)), chooses an index, and uses the inner opposite-polarity algorithm on the two selected endpoints via paid indexed access, in H^e_(i-1) time up to logs. Apply A(q) to convert the universal stage into existential, merge with bank guessing; use dual of deterministic relation for opposite sign. Recurrence e_i=max(a,s+x_i,q e_(i-1)). Outer free levels use FLMV (12)-(13) with alternating bank polarity, merging neighboring equal-sign blocks; e_i=max(s+x_i,e_(i-1)). Keep bank fixed before index. Nonselected ancestor banks not arguments to inner routines; they remain charged storage along path. Only local input address conversion, not physical padding, is used. Polylog index cost at fixed depth.

Expansion gives E >= q^r(t-sum x_i), q^r s, q^(r-1) a and w_i(s+x_i) for all i, w_i=q^(r-i) on paid levels, 1 on free levels. Thus each x_i <= E/w_i-s; summing with leaf lower bound yields E(ell-1+W_r)>=t+(r+ell-1)s. Conversely choose nonnegative x_i within these capacities with sum max(0,t-E/q^r) <= t-s. Capacities nonnegative by floor. The recurrence attains the displayed optimum. All bounds are for this sufficient template, not necessary for arbitrary simulations. Uniform machines for each fixed exponent/r, no claim of efficient compiler synthesis.

Virtual padding: given L0 in Sigma_ell TIME[H(N)], pad language with delimiter and zeros to length Theta(H); deterministic inclusion applies there. Simulate that fixed machine on physical x by indexed virtual padding, time H^(t+o(1)), space H^(s+o(1)), with binary counters, access and encoding overhead charged. The deterministic machine used in the checkpoint proof has the original compact input, not a materialized H-bit input. This reproduces the standard hierarchy proof (not a claim that source can be shrunk for arbitrary SAT). All fixed exponents get sufficient strict slack for logs. Terminal alternating paths cost H^(E+o(1)) time, S<=H^(E+o(1)) via explicit bank retention and bounded-width scratch, CM<=H^(2E+o(1)); RAM probes <= time up to logs, word length O(log H). These are alternating path caps, NOT deterministic SAT resource bounds or free deterministic bank acquisition. No proof output, strategy acquisition, or CM lower bound inferred.

### Exact difference and obstruction
Standard paid reciprocal budget U_r=q^(-r)+sum_(j=1)^r q^(-j). Hence W_r-U_r=1-q^(-r), strictly below 1. The additive input rule can help even when q>=2, unlike standard recurrence, but total improvement in reciprocal budget is bounded by one. At ell=1, t=p and q=p>=2, W_r<p/(p-1) for finite r, so E>=p/W_r>p-1>=1 even granting s=a=0 (limit for a). Thus even perfect linear bank scanning plus p-powered replay cannot force arbitrary-p crossing within this template. For q>1, optimal additional gain max_r (W_r-1-rs) increments by q^(-r-1)-s; at 0<s<1 maximize at r=floor(log(1/s)/log q), with tie allowed, before floors; q^r s floor also obeys <=1, strict requires slack or smaller r. For q=1+lambda/p the leading large-p threshold remains 1-s+s ln s, since W-U<1; does not eliminate arbitrary-p requirement. For higher ell, require actual t_ell,s_ell, no common PH exponent.
Example ell=1, t=2, s=1/20, q=3/2, r=3, a=1/100: W=65/27, E=1161/1300, slack 139/1300. Standard U_r<2 for every finite r so (2+r/20)/U_r>1. This is a genuine improvement over this particular template under stronger premise A, not a new unconditional lower bound or actual crossing.

### Restricted positive route to A(p)
Given one ordinary SAT solver with fixed exponent p>=1 and a fixed verifier with a supplied/extractable branch-independent set of all source addresses it could read, with size O(R polylog L) and enumeration, copy, and address mapping charged O(soft-O(L+R)), then compact those bits and simulate every branch with polylog address lookup. Apply ordinary quasi-linear Cook/FLMV reduction after time padding the compact O(soft-O(R)) input, solve and complement deterministically in soft-O(L+R^p). This establishes A(p) in the restricted support contract, not for all recursively arising validators. Must know the support contains every branch's reads; the union can be the full checkpoint bank even when each branch reads only two configurations. Acquisition of that support, remapping, and SAT solver workspace are explicit; no low-space bound. A(p) at p>=2 is still insufficient in the one-block template, and PH collapse alone gives neither full support nor q near one.

## AIS-2 (unconditional scoped exact-degree bank authentication floor)
Fix ordinary source x, initial and final states, deterministic segment transitions and an M-bit fixed-width canonical bank. At most one bank is valid, since induction from initial state fixes each intermediate configuration. A true instance has exactly one. More generally let K>=1 banks be accepted by a fixed exact relation. A nondeterministic accepting path is determined by its guessed bits and observed input replies. Allow arbitrary adaptive queries where each reply bit is a Boolean polynomial in the unknown bank bits of degree d_j over GF(2), after fixing prior transcript. Allow arbitrary local computation and arbitrary fixed side information independent of the bank; any bank-dependent advice must be included in degree ledger or acquisition. Fix a successful path on a valid bank. Its transcript consistency indicator is product_j (1+P_j(z)+reply_j), multilinearized. This nonzero Boolean polynomial is supported on only accepted banks, because all transcript-consistent banks can repeat the same nondeterministic guesses and all observations. Its degree <=sum d_j. A nonzero degree D multilinear polynomial on M bits has support >=2^(M-D): induct on M, split as x_M*g+h; if g=0 double h support; else for each point with g=1 one extension is nonzero, and deg g<=D-1. Hence sum d_j>=M-log_2 K. For one valid bank, sum degrees>=M, tight (read all bits). In ordinary w-bit word input access d=1, at least ceil(M/w) probes on any accepting path. With each reply width w and degree <=D, at least (M-log K)/(wD) probes. GF(2^w) multilinear extension queries to the bank as a table are linear in its Boolean entries, each coordinate has degree <=1; same bound even granting these replies for free. Fixed external equality oracle A and its low-degree extension cannot distinguish identical bank transcripts if invoked only with already acquired information; proof holds there too, including the PSPACE equality world of AW Theorem 5.1. This is NOT a general algebrization countermodel for A(q) or unrestricted ordinary algorithms: an arbitrary nonlinear query of degree M, a promise on bank encodings, joint root decision or randomized/interactive verification can evade. Nondeterministic positive validation cannot avoid the all-input bank read with a short guessed proof: accepting choices fixed in the argument. Conversely rejecting an invalid identity-transition bank is a single challenged nonzero bit. On the identity example bank M=(B-1)s_state, original indexed explicit bank length Theta(M) up to logs; no unrestricted lower bound on SAT, QSAT or a root which chooses its own correct bank. For physical materialization with bounded w-bit writes and all M cells simultaneously live, allocation ramp yields Omega(M^2/w) CM under that extra contract only. Read-only input probes alone imply no such CM, and CM<=TS is not reversed.

This pinpoints why it is legitimate to seek A(q) as additive input cost, but not to omit that cost in a full-bank exact verifier. First OPEN: syntax-dependent all-context ordinary solver transformation exposing an independently paid smaller support or proving a signed q sufficiently near one with compatible s. In the exact-degree model no sublinear full-bank positive authentication, including characteristic-two linear fingerprints. No barrier bypass or general separation.

## Primary-source verification
[1] FLMV JACM 2005 https://lance.fortnow.com/papers/files/tst.pdf Theorem 2.1, Theorem 3.1, equations (12)-(16), Lemma 5.3, Cor. 5.8, 7.12. Visually checked PDF pp.4,15,18,23,27. Theorem 7.11's preprint statement appears to have a negated inclusion typo; its proof and Cor. 7.12 use the correct implication: inclusion implies t*s^(ell-1) not o(N^ell). Deterministic SAT exclusion d<((c+2)/c^2-c)/2 for c>1; at (6/5,1/2) margin 1/90. Higher ell>=2 exclusion c+(ell-1)d<ell, strict.
[2] Diehl-van Melkebeek 2006 https://doi.org/10.4230/DagSemProc.06111.20 Theorem 7, visually checked PDF p.8. Bit-local reduction preserves simultaneous deterministic exponents with logs; randomized paper's own lower bounds are distinct.
[3] Buss-Williams 2015 https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ 2cos(pi/7) subpolynomial-space rule-system ceiling only. A(q) is an extra premise outside those standard rules, not a bypass proved.
[4] Aaronson-Wigderson 2009 https://www.scottaaronson.com/papers/alg.pdf Theorem 5.1 p.23 (visually checked): NP^Atilde subset P^A for PSPACE-complete A, extension in PSPACE. Mere Boolean gate inspection or arithmetization is not a proven nonalgebrizing step.
[5] Nisan-Szegedy 1994 https://doi.org/10.1007/BF01263419 Boolean multilinear representation background; AIS-2 support argument self-contained. No ETH/SETH.

## Executed exact checker (Python 3)
28,800 rational schedules checked, 65,808 nonzero Boolean truth tables checked, 0 discrepancies; example 1161/1300, FLMV margin 1/90. Finite verification does not establish A(q).
```python
from fractions import Fraction as F
from itertools import product
def optimum(t,s,a,q,r,ell):
    weights=[q**(r-i) for i in range(1,r+1)]+[F(1)]*(ell-1)
    U=q**(-r)+sum(1/w for w in weights)
    E=max(q**r*s,q**(r-1)*a,(t+len(weights)*s)/U)
    remaining=max(F(0),t-E/q**r)
    xs=[]
    for w in weights:
        cap=E/w-s
        assert cap>=0
        x=min(cap,remaining); xs.append(x); remaining-=x
    assert remaining==0 and sum(xs)<=t-s
    e=max(s,t-sum(xs))
    for x in xs[:r]: e=max(a,s+x,q*e)
    for x in xs[r:]: e=max(s+x,e)
    assert e==E
    oldU=q**(-r)+sum(q**(-j) for j in range(1,r+1))
    assert U-(ell-1)-oldU==1-q**(-r)
    if ell==1 and t==q and q>=2: assert E>=1
    return E
profiles=0
for q,t,s,a,r,ell in product([F(11,10),F(6,5),F(3,2),F(2),F(5,2),F(4)], [F(1),F(3,2),F(2),F(5,2),F(4),F(8)], [F(0),F(1,20),F(1,10),F(1,2),F(1)], [F(1,100),F(1,10),F(1,2),F(1)], range(1,9), range(1,6)):
    optimum(t,s,a,q,r,ell); profiles+=1
print(profiles)
print(optimum(F(2),F(1,20),F(1,100),F(3,2),3,1))
polys=0
for m in range(1,5):
    for bits in range(1,1<<(1<<m)):
        a=[(bits>>i)&1 for i in range(1<<m)]
        for j in range(m):
            for i in range(1<<m):
                if i&(1<<j): a[i]^=a[i^(1<<j)]
        d=max(i.bit_count() for i,v in enumerate(a) if v)
        assert bits.bit_count()>=1<<(m-d)
        polys+=1
print(polys)
print((F(16,5)/F(36,25)-F(6,5))/2-F(1,2))
```
Receivers FLMV Resource Compiler (verify additive-time uniform premise and clock), Strategy DAG (support coverage), Relativization Red Team (degree and oracle scope), Synthesis (same-realization integration). Preserve roles/states/schedules/release gate.