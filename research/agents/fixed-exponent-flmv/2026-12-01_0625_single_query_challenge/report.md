# SQC-1: single-query challenge replaces aggregate SAT work
2026-12-01 Pacific. PROJECT PROVED WITH SCOPE, CONDITIONAL ON FIXED SAT DECIDER; P versus NP OPEN. Independent reconstruction requested.

## Intake and sources
Read AGENTS.md, CURRENT_HANDOFF.md, previous 0525 APV-1 report and latest registry entries APV1/CWEC1. The peer canonical-witness edit result is complementary; the present approach does not acquire witnesses at all. FLMV original https://lance.fortnow.com/papers/files/tst.pdf, Theorems 2.1,3.1,5.4,7.11, Lemma4.1 and Eq13 (printed p13 and p27 visually checked; the 7.11 statement has reversed inclusion, proof has intended implication). Williams https://people.csail.mit.edu/rrw/sat-journal-final.pdf Lemma2.6/Thm4.5 (p26 visually checked). Supplied Williams2025 Thm1.1, Remark1.6 and discussion: space-only multitape simulation, no same-time general RAM guarantee. No ETH/SETH or FP=#P. No external Drive/branch or native root testing in this run.

## 1. Single-query challenge theorem
Assume only for contradiction P=NP, fix uniform ordinary explicit SAT decider A with time O(m^p), p>=1, and space O(m^u). Let a uniform deterministic ordinary SAT-oracle controller have physical charged time T=N^(a+o(1)), complete retained workspace S=N^(b+o(1)), including explicit query buffer maximum M=N^(beta+o(1))<=S, invocation count Q<=T. Model: FLMV random-access bit machine, address and source costs charged; no free virtual input. All fixed levels before N tends to infinity. More generally the lemma holds with any actual deterministic SAT decider runtime R(M), using monotone worst-case envelope.

Terminal Sigma2 computation for a window L:
- Read serialized starting configuration; existentially replay the controller for L physical ticks, guessing one answer bit at each oracle call. Retain its query root, length and bit. Persistent binary segment tree stores explicit query contents by path copying per edit; O(S+L) nodes up to polylogs, including initial tree, invocation records and all versions; no need for interning or distinct-query testing. Charge construction and every access. Logical length retained; materialization uses O(M polylog N).
- Compare endpoint or its inequality, or desired accept/reject. Universally select ONE invocation (invalid selectors vacuous, never override failed deterministic checks); reconstruct that precise snapshot and run A once, comparing answer. If no invocation, vacuous. The first incorrect guessed answer on any replay is rejected on its selected branch; true answers yield a successful transcript. No aggregate witness volume, no dependence on number of distinct queries, no sum of solver runtimes across calls.
- Clocks and space bounds enforced on arbitrary starting configurations; absorbing halt/FAIL for malformed config or physical overflow. Even if guessed false answer leads to overflow, challenge all prior calls. Solver time is charged on the universal branch, not in controller retained S; complete verifier workspace may be as large as its charged running time. If A uses separate read-only input, snapshot is explicitly materialized; ordinary bit-access overhead polylog. Thus branch time soft-O(S+L+M^p). Both equality and inequality have Sigma2 verifiers; complement gives Pi2 equality. Endpoint selection merged into outer quantifier. Apply j-2 checkpoint layers with B checkpoints per level, using opposite polarity merger, exact serialized configs and L=ceil(T/B^(j-2)), padding absorbing states. Branch time soft-O(BS+L+M^p), j>=2 (j=2 no layers). For a>=b, optimize B=N^((a-b)/(j-1)); fixed j and slack absorb polylogs:
  f_Q(j)=max(beta*p, b+(a-b)/(j-1)).
For a<b use max(b,a,beta*p). No requirement beta*u<=b. This is an alternating simulation, NOT a simultaneous deterministic time-space improvement. If query length is variable use maximum solver time on true windows (computable cap with overflow fallback or fixed maximum length); no independent minima. The physical replay can be charged at T including q; q<=a. Class-wide Sigma_kTIME[N] assumption or proved quasilinear, bit-local transfer required; ordinary NP completeness alone insufficient.

Unconditional weighted oracle f_O(j)=b+(v-b)/(j-1) with v=max(a,q+beta) follows separately by debiting every explicit query length, existential positive witnesses and universal negative challenge. Pending query crossing costs <=S. Deterministic substitution f_D(j)=[tau+(j-1)sigma]/j with tau=max(a,q+beta*p), sigma=max(b,beta,beta*u). FLMV7.11 applies only to the simultaneous profile; FLMV5.4 has additional padded-space and coNTIME hypotheses, not automatically supplied. FLMV3.1 transfers a single SAT exponent to NTIME linear, not fixed exponent across all PH (Lemma4.1 exponent multiplication). Williams2025 not used as simultaneous bound.

## 2. New fixed-exponent floor
Direct complementary diagonalization forbids both beta*p<1 and a+(k-2)b<k-1. Thus p>=1/beta if the physical condition holds, regardless of u.

Williams inductive combination: f_j=min(f_O(j), f_D(j), f_Q(j)) or any subset of valid complete simulations. A_k=1, e_j=A_j f_j, A_(j+1)=A_j e_j. Until first strict crossing e>=1, padding valid (use arbitrarily small slack at finite levels). Lemma2.6 collapses j to k with cost A_j, then padded source compiler at that scale; no assumption of uniform exponent over PH. Negative G=sum_i 2^(-i-1) log f_(k+i) implies finite e<1, by log A recurrence and bounded f. Positive G is only survival of this test. Strict first-stage replacement requires f_Q(k)>=R=f_O(k) exp(-2G_O), G_O>=0. If physical lambda=(a+(k-2)b)/(k-1)<R, then p>=R/beta. This avoids earlier lambda+beta*p terminal work or global q+beta*p costs.

More robust pure-profile version: for fixed b in (0,1), define C_r(b) unique root of sum_i 2^(-i-1)log[b+(C-b)/(r+i)]=0 (strict monotonicity, positive asymptotically, negative at C=b). If beta*p<=b then f_Q(j)=b+(a-b)/(j-1) for every j>=k, a>=b. Therefore a>=C_(k-1)(b) is necessary. For ANY class-wide compiler family with b bounded below by positive constant, beta_k->0 and a_k<C_(k-1)(b_k) strictly at infinitely many fixed k, one fixed p becomes impossible: p>b_k/beta_k at those k. No fixed lower bound on a's deficit needed, since each k chosen before N and recurrence can take arbitrarily many finite stages. With weighted v>=C and physical gap Delta=v-a<=beta, sufficient numerical condition is v-C<Delta. This relaxes the one-stage test, but requires deriving such physical compiler from P=NP. That is OPEN. Do not infer a<C from v>=C. If beta=0 interpret fixed p*beta=0; no division.

## 3. Exact numerical example
k=12,b=4/5,v=127/40,a=q=633/200,beta=1/100,p=u=100. W_O=447/40>=11, W_P=3033/200>=12. Pure weighted oracle and old min(oracle,deterministic) recurrences identical (f_D>=f_O all j>=12); exact A_25*b>1, after every prior e>=1, certifies survival forever because f>=b. New min(oracle,single-challenge) first f_12=203/200, then chooses oracle at j>=13, crossing at j=17 with e approximately .9945577979. Thus even p=100 and u=100 can be excluded for this hypothetical class-wide profile by using actual decider only once per branch; all older two-sided/mixed deterministic tests just named survive. No claim of survival of every other APV/seed-based rule. All caps hypothetical.

## 4. Promise-local checkpoint repair
Useful for incremental witnesses where budget feasibility depends on nondeterministic witness choices. No need to define a deterministic canonical overflow transition just to compose a terminal verifier. Let actual execution at every fixed boundary be C_i. Suppose both endpoint equality and inequality have bounded Sigma2 predicates correct for every proposed endpoint whenever start equals the actual boundary C_i. On any other starting config they can behave arbitrarily, provided machines halt within global branch caps. Complement inequality supplies Pi2 equality on good starts. For an interval, existentially guess bank/end, universally choose subinterval and apply Pi2 equality (merge its first universal). For a wrong proposed global endpoint, every bank has a FIRST mismatch, whose start is actual, so its selected subinterval rejects. For the right endpoint actual bank succeeds. Repeat for inequality by existentially choosing any different endpoint. Induction establishes both predicates on actual starts at every depth. This is a promise-local version of FLMV Eq13; clocks still enforced on ALL branches, correct only on actual aligned starts, not arbitrary promises about inputs. No issue if off-path terminal predicate is partial, so one can reject all guessed transcripts exceeding a witness edit budget without proving existence of an alternative affordable witness. True-path certificate existence is still a required cap, not a derived consequence of P=NP.

Finite check executed: all 27 actual length-two paths on three states, all 4096 arbitrary off-path truth tables (two relations), every target, equality and inequality, 663552 checks, zero discrepancy. This tests first mismatch reasoning, not unrestricted complexity lower bounds. Exact recurrence arithmetic executed in Python fractions; reproducible code below. No compiler construction, pvsnp changes, or separation.

## Reproducible checker (Python 3)
```python
from fractions import Fraction as F
b=F(4,5); v=F(127,40); a=F(633,200); beta=F(1,100); p=u=100
tau=max(a,a+beta*p); sigma=max(b,beta,beta*u)
assert v+10*b==F(447,40) and tau+11*sigma==F(3033,200)
for mode in ('oracle','oldmix','newmix'):
    A=F(1)
    for j in range(12,29):
        o=b+(v-b)/(j-1); d=sigma+(tau-sigma)/j
        h=max(beta*p,b+(a-b)/(j-1))
        f={'oracle':o,'oldmix':min(o,d),'newmix':min(o,h)}[mode]
        e=A*f
        if e<1:
            assert mode=='newmix' and j==17
            print(mode,'cross',j,float(e))
            break
        if A*b>=1:
            assert mode!='newmix' and j==25
            print(mode,'all-depth safe',j,float(A*b))
            break
        A*=e
    else: raise AssertionError('no certificate')
```
First OPEN: derive actual solver-aware physical clock a below the critical C at shrinking explicit beta (or first-step lambda<R), with all acquisition, input and checkpoint work charged. Local verification theorem alone is not a universal hierarchy compiler. Registry proposed ID RLB-004-SQC1; independent review requested.
