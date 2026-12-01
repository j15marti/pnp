# THC-1: timed hard-affirmative challenge and actual independent-runtime obstruction
2026-12-01 08:29 Pacific. PROVED WITH SCOPE; P vs NP OPEN. New derivation extends APV1 (positive volume), SQC1 and PWP12 hybrid selected-query challenge; not claiming new positive-volume idea. Read AGENTS.md, CURRENT_HANDOFF, SQC1, USQC3/QMO1, HSF1, APV1 registry, SOSC1, EBF1, RGA1. No native benchmark or external reviewer intake this run.

## Contract
Fix k>=2, original encoded N. Uniform ordinary explicit CNF-SAT oracle controllers for all Sigma_kTIME[N], or a fixed complete source with proved quasilinear bit-local transfer. Physical charged time N^(a+o(1)), serialized complete space N^(b+o(1)), max encoded query M=N^(beta+o(1))<=S, 0<=beta<=b<1, a>=b>0, invocation count N^(q+o(1)), q<=a. Retained explicit query tape and log-cost addressing; no free virtual queries. Invalid CNF strings are NO. Uniform deterministic partial evaluator E(Q,N) returns YES/NO/UNKNOWN, sound when not UNKNOWN, branch time N^(t+o(1)), t>=b. It can be a fixed finite portfolio of exact structural terminals with a clock, or any fixed SAT machine run to a clock; no assumption P=NP. E depends only on explicit query and N, no unverified external advice. Define hard affirmative traffic H_E(x)=sum_{i: SAT(Q_i)=YES,E(Q_i,N)=UNKNOWN}(1+|Q_i|), counting repetitions. Assume N^(v+o(1)) bounds T+H_E on true runs, v>=a. Class-wide bounds or explicit transfer required.

## THC-1 two-block simulation
Define a deterministic semantic clock for the controller: physical tick at each transition; at oracle call determine true SAT bit and E category, retain result and insert 1+|Q| idle ticks exactly when E=UNKNOWN and true SAT=YES. This is a mathematical expanded transition, NOT a claim that the physical machine evaluates E free. WAIT counters and answer flags add O(log N) serialized bits; true runs fit weighted horizon, pad to a fixed clock with absorbing halt; cap arbitrary malformed configs, addresses, logical length, physical/weighted ticks and space overflow in absorbing FAIL. Pending waits in a starting checkpoint are deterministic countdowns; check new calls only on their initiating transition. False flags must be challenged even if they induce a wrong wait or overflow.

For interval of L weighted ticks:
- Existential replay guess answer and E category at each initiating call, retain exact persistent query snapshot via binary path copying on each charged edit. Allocate a satisfying assignment of at most |Q|+O(1) bits to each claimed UNKNOWN YES (dense relabeling or standard explicit-CNF witness format, parse selected query). Witness allocation O(L+M): all started waits except possibly last finish inside interval, and their charges are disjoint. A pending wait at start needs no new witness. Enforce replay bounds on all guesses, compare proposed endpoint (or inequality). At most O(L) new calls; tree+records soft-O(S+L), witnesses soft-O(L+M).
- Universal chooses one initiated call and candidate assignment. Materialize exact selected snapshot in soft-O(M). Run E once with its clock, verify its claimed category (and output if known); if UNKNOWN YES check stored witness; if UNKNOWN NO reject iff selected candidate satisfies query. Invalid selectors or assignments vacuous only after all required deterministic checks; bad replay always rejects. E classification is verified even when guessed wrong. No E execution for unselected queries. Correct replay passes; first incorrect bit or category fails its selected challenge. No hidden acquisition or verifier time/space mixed with retained controller b.
- Both equality and inequality have Sigma2 predicates, hence by complementation Pi2 equality/inequality. Can use fully totalized semantics or promise-local first-mismatch proof from SQC1: correct starts suffice, every incorrect checkpoint bank has a first bad interval with actual start; all branches clocked. Initial and accepting endpoints serialized exactly (clean up O(S) or use accept/reject predicate). With j-2 checkpoint layers merge selector into opposite first block. Branch time soft-O(B S+L+M+N^t), L=ceil(N^v/B^(j-2)). For fixed j>=2 choose B=N^((v-b)/(j-1)); result f_E(j)=max(t,b+(v-b)/(j-1)). Same both polarities. This is alternating branch time, NOT an improvement of simultaneous deterministic time and space.
In particular E always UNKNOWN gives a tighter affirmative-only weighted oracle bound v_++(k-2)b>=k-1, where v_+=exponent(T+sum YES query lengths). General t=b gives same inequality with unresolved YES traffic. No restriction on negative traffic, no assumption that partial evaluator can be cheaply run on all queries.

## Williams switching
Let A_k=1,e_j=A_j f_j,A_(j+1)=A_j e_j where f_j is min of independently valid complete profiles. Before first e<1, Lemma2.6 padding permits j+1 to j with exponent e_j, then j to k with A_j, then replay at padded scale. Fixed finite sequence; strict margins absorb arbitrary small slack and polylogs. e_j<1 contradicts FLMV2.1. For t=b, f=b+(v-b)/(j-1) and log A_(k+d)=2^d sum_{i<d}2^(-i-1)log f_(k+i); if v<C_(k-1)(b), negative infinite sum implies finite crossing (bounded log f). Thus v>=C. For a<C, hard affirmative volume exponent >=C, Q_hardYES exponent >=C-beta. For t>b, any finite strict crossing of f_E(j) at v=v0>=a certifies v_E>v0 in exponent-cap terms.

## New actual-runtime theorem
Fix ANY exact deterministic ordinary SAT decider A in matched bit model, possibly exponential. Let R_A(x)=sum_i actual raw runtime of fresh independent A executions on actual queries Q_i (no caching or inter-query sharing). Suppose R_A<=N^(tau+o(1)) uniformly. Choose E to run A for floor(N^t) raw steps, then return UNKNOWN if unfinished; bounded simulation overhead polylog, input materialization charged in branch. Then each hard YES consumes >floor(N^t) raw steps of A, so H_E <= O(M R_A/N^t), hence v_E<=max(a,tau+beta-t). If t>=b and v0>=a and f_E(v0,t) has a finite strict crossing, necessarily tau>v0+t-beta for upper exponent caps (safe weak lower bound if taking limits). In particular for a<C and t=b:
  tau >= C+b-beta.
This is a lower bound on ACTUAL independent evaluation runtime in this scoped complete-controller setting, unlike QMO1's size-power accounting. It is not a lower bound on general SAT solvers or on shared evaluation. It uses no assumption of P=NP, and applies to any exact A. Class-wide version: for every prohibited upper exponent, some source language violates it. Fixed complete-source version requires resource-preserving transfer. No claim that individual queries are hard on all algorithms.

Direct deterministic two-sided FLMV certificate with sigma>=b and tau+(k-1)sigma<k therefore requires b-beta < D_k(b)-C, D_k(b)=k-(k-1)b. Bound gap: let r=k-1, I geometric with Pr(I=i)=2^(-i-1), E I=1, Var I=2. At C root Jensen gives E[b+(C-b)/(r+I)]>=1, so C>=b+(1-b)/E[1/(r+I)]. Exact identity 1/(r+I)=1/(r+1)-(I-1)/(r+1)^2+(I-1)^2/((r+1)^2(r+I)). Thus E reciprocal <=1/(r+1)+2/(r(r+1)^2), and D_k-C <= 2(1-b)/r. Consequently independent serial substitution in positive-deficit corridor would require beta>b-2(1-b)/(k-1). For b bounded below and k growing, beta->0 cannot yield the direct certificate via independent evaluation. Shared non-black-box execution not excluded. This is a design constraint, not derivation of controller existence. FLMV already forbids any realized class-wide simultaneous direct certificate; the new result identifies forced actual query workload before space enters.

## Exact test executed
k=12,a=317/100,b=4/5,beta=2/5,q=14/5,p=16,u=1; v=max(a,q+beta)=16/5. Single-bin self-finance P0=max(1,a,q/(1-beta))=14/3. Hypothetical old min(O,U,SQC fixed p,D fixed p,SQC self-finance,D self-finance) survives all depths: A_19*b=1.1315341113>1, all earlier e>=1, later f>=b. Assume v0=3171/1000 for hard affirmative clock and t=b+(v0-b)/16=15171/16000. New min with f_E crosses j17, e=0.9980841078585971. Therefore actual independent-runtime upper exponent tau<=v0+t-beta=59507/16000=3.7191875 is forbidden for this hypothetical class-wide controller. No claim all prior APV1 or other schedules survive, no actual measured controller.
Reproduce with Python:
```python
from fractions import Fraction as F
k=12; a=F(317,100); b=F(4,5); beta=F(2,5); q=F(14,5); p=16
v=max(a,q+beta); P0=max(F(1),a,q/(1-beta)); v0=F(3171,1000); t=F(15171,16000)
assert v0+t-beta==F(59507,16000)
for mode in ('old','new'):
    A=F(1)
    for j in range(k,40):
        fs=[b+(v-b)/(j-1), b+(a-b)/(j-2), max(beta*p,b+(a-b)/(j-1)),
            b+(max(a,q+beta*p)-b)/j, max(beta*P0,b+(a-b)/(j-1)), b+(P0-b)/j]
        if mode=='new': fs.append(max(t,b+(v0-b)/(j-1)))
        e=A*min(fs)
        print(mode,j,float(e))
        if e<1:
            assert mode=='new' and j==17
            break
        if A*b>=1:
            assert mode=='old' and j==19
            break
        A*=e
    else: raise AssertionError('missing certificate')
```

## Marked contradiction hypothesis only
Assume P=NP: fix one uniform SAT decider with finite p,u. If actual compiler has a<C and beta*p<b, all queries fit t=b clock for large N, hard YES traffic zero, impossible. Equality beta*p=b handled by finite strict crossing continuity and small slack in t. Hence p>b/beta for this corridor, but P=NP has not been shown to produce that corridor. Standard SAT-to-NTIME transfer and repeated alternation merging multiply exponents; cannot infer uniform fixed PH exponent. Need derive genuine non-black-box controller and query sharing with positive physical deficit. All portfolio terminals can be combined into E by fixed-budget sound partial evaluation, but no universal low hard-YES volume has been established. No ETH/SETH or FP=#P, no pvsnp or other agents modified.

## Primary source audit
FLMV https://lance.fortnow.com/papers/files/tst.pdf pp4,6,10,16,27 visually checked: Thm2.1 complementary time hierarchy; Thm3.1 bit-local NTIME transfer; Lemma4.1 exponent multiplication; Thm5.4 additional coNTIME and padded-space hypothesis; Thm7.11 printed inclusion reversed, proof and Cor7.12 establish intended necessary tradeoff. Williams https://people.csail.mit.edu/rrw/sat-journal-final.pdf pp13-14,26 visually checked: Lemma2.6 and Thm4.5 (subpoly space) supply merging and induction structure, extension to b>0 explicitly derived here. Williams 2025 https://arxiv.org/pdf/2502.17779 pp1,18 checked: space-only multitape simulation, restricted oracle query lengths and exponential low-degree extension cost discussed, no simultaneous general RAM claim. New result independently reviewable; proof closure OPEN.