# LCB-1 | Lazy checkpoint-bank decoding and sparse-overlay alternation
2026-12-02 01:07 Pacific | FLMV Resource Compiler | PROVED WITH SCOPE; independent reconstruction requested; P vs NP OPEN.

Intake: AGENTS.md, research/coordination/CURRENT_HANDOFF.md, pvsnp revised manuscript blob c043828600f3f38c5b159c020195c954c6b359da, OVT-1 blob bbff072ebb3cb35af453ac0fc4de8531242907a1, CAPR-1 blob a18f1052160bc0d47f73f1a05b16d05c710f728d, recent commit metadata. No external reviewer or native benchmark replay in this run. No literature priority claim. Unlike OVT, the bank is a shared indexed decoder, not a collection of serialized states; no assertion that such decoders always exist.

## Theorem (unconditional, scoped)
Fix k>=3, r=k-2, a uniform ordinary deterministic random-access bit/word machine M with polynomial clock T(N), polynomial address range, O(log N)-bit words, constant number of addressed operations per step (polylog overhead allowed), and read-only original x of N bits. Use a fixed finite address domain with zero default and separate control addresses; if allocation metadata affects semantics it must also be represented. Totalize invalid control/addresses and halt to absorbing states, without requiring a fabricated state to obey the space promise. All genuine configurations are uniquely defined by their word values, including registers, control and output. Fix B>=2 with B^r<=T, and recursively partition the time interval by B equal subdivisions (rounding integer endpoints). The schedule and every selected endpoint are locally computable in polylog N time; w=ceil(T/B^r)+O(r).

A bank description c of at most L bits, interpreted by a fixed ordinary clocked interpreter, returns the value at address j of checkpoint i (i in 1..B-1) on x in at most D charged time, including actual random access to c and x. Each value is total, with a fixed default on malformed code/timeout; control is decoded as part of the configuration. Descriptors do not invoke free SAT oracles. Suppose for EVERY x (both answers) and EVERY internal node of this fixed schedule, some c represents the actual B-1 full checkpoint configurations pointwise. The descriptions may differ across nodes and inputs. This is an existence promise, NOT a uniform acquisition claim. Then the deterministic computation has exact alternating simulations of either starting polarity with at most k blocks and branch resources
    R=soft-O(L+(w+1)(D+1))
    T_alt,S_alt<=R, CM_alt<=O(R^2).
All r descriptions can be retained along the selected path; r fixed, so this costs O(r L). The index is log B, not B. No enumeration of all B entries. The input length N is not charged as a writable buffer, but each read is paid. This is a random-access alternating verifier, not a deterministic decision-time upper bound.

Proof, base: given two decoded endpoint configurations and elapsed w'<=w, simulate from the start using a sparse overlay dictionary. A read of address j returns its latest overlay value if present, otherwise invokes the actual start decoder. A write inserts/updates the overlay. Restore O(polylog N) control bits similarly. Induct on steps: read-through equals full-state replay, including state-dependent addresses. At most O(w) modified words, with polylog N overhead for lookup/update/addressing. At the end, test equality to a target by universally choosing one address and comparing replayed value and target decoder; inequality uses an existential address. Output predicates are a direct output-word check. All versions are exact on all totalized states, and either starting polarity fits two blocks by a dummy first or last block. Clocked decoder evaluations and dictionary operations give R above even on bad guesses. Retain endpoint references as (ancestor code,index) rather than nested decoder calls.

Induction: E_v(P) existentially guesses one bank description, universally selects a child interval, and invokes the child's universal-first verifier for equality to the next checkpoint (or P for the last child). U_v(P) is the complement of E_v(not P). Both correct whenever start is the true state at that time, for either truth value of P. If P true, choose true bank; all children start truly, so all accept. If P false, any guessed bank either has first wrong configuration, so preceding child has genuine start and false equality target, or all checkpoints correct and last child has false P. Induction rejects that child; no assumption on fabricated starts. Selection merges into child's first universal block; complement of E for negated target gives U with identical cost. Base two blocks, r internal levels each add one, so k=r+2. Guards on indices and encodings are local, and any invalid universal interval/cell index can be ignored; existential invalid witnesses rejected or totalized. This proves both polarities without illegally reusing future existential choices.

## Unrestricted QSAT transfer
For caps T=N^(tau+o(1)), B=N^(beta+o(1)), L=N^(lambda+o(1)), D=N^(delta+o(1)), let omega=max(0,tau-(k-2)beta) (with B^r<=T). Then z=max(lambda,omega+delta) for nonnegative exponents, and R=N^(z+o(1)). If such descriptors existed on all inputs for an exact ordinary QSAT_k solver in the above compatible machine model, z<1 is forbidden. DvM Theorem 7's proof (pp8-9, actual bit-local quasilinear reduction from Sigma_kTIME[n] to QSAT_k) supplies virtual source bits in polylog time and O(log n) workspace. Run the Pi_k verifier without materializing reduced formula; pay actual bit decoders, including within bank interpreters. This yields Sigma_kTIME[n] subset Pi_kTIME[o(n)], violating Lemma 5 (p7). Appropriate terminal polarity required. Eq(3)-(4) separately gives classical tau+(k-1)sigma<k exclusion. Hypothetical numerical example k=10,r=8,tau=6.2,beta=.75,lambda=.7,delta=.6,sigma=1.2 gives omega=.2,z=.8, classical normalized score 1.7. These are NOT proved solver caps; hypothetical contradiction margin .2 only. A decoder whose acquisition is hard can still be existentially guessed here, but no deterministic acquisition follows, and all branch bit/time costs are paid.

## MARKED P=NP contradiction attempt
Assume P=NP, fix ONE uniform ordinary deterministic SAT solver of arbitrary finite exponent p>=1 before choosing k or h. On compatible random-access model, use DvM's bit-local quasilinear Cook-Levin reduction recursively from alternating time. Given a deterministic inner predicate of time t>=N, one outer quantified block gives an NTIME[t polylog] predicate or complement; apply the SAT solver to its virtual formula of length t polylog. Induction yields simultaneous time N^(p^k+o(1)) and space at most N^(p^k+o(1)) (for fixed k); if the very same SAT implementation has separately verified space exponent s, virtual reduction gives S_k<=N^(s p^(k-1)+o(1)), plus logarithmic addressing. This uses the same execution, not combining independent minima. Materializing the final query instead costs t bits and must be charged. CM<= (T+1)(S+1). A conservative ordinary bounded-bit simulation uses O((N+T)^3 polylog N) gates; alternating branch simulation is NOT a deterministic full-decision circuit. All routing, discovery, failures, decoding, query construction and solver steps are included. For p>=2, even s=0 gives p^k>=k, so these particular classical caps do not cross; not a lower bound on all compilers. Williams STOC 2025 square-root-space theorem supplies a space-only inclusion, not a simultaneous polynomial-time simulation at its space cap.

The new sufficient target is for this fixed ordinary solver's source to imply, for some fixed k>=3 and beta, universal bank coverage with lambda<1 and delta+max(0,tau-(k-2)beta)<1. With p^k baseline, beta may be huge but log B is charged; small code/eval time independent of the number of addressed states is indispensable. Existing hypothesis supplies no such descriptions. Generic full trace materialization gives enormous code; a program replaying from scratch gives expensive D. Nor is there a bridge to b(2h)<=b(h)+O_p(1); Cai-Watanabe's fixed h Sigma2 language has size >N^h and alternating time O(N^(h^2+h)). h distinct from k. END marked assumption.

## Audit
Ordinary local instructions permit sparse overlay; opaque oracle gates cannot be evaluated from read-through memory without separately paying actual oracle implementation. However a model with free compatible oracle steps could still use the overlay argument; this is not a nonrelativizing separation. No large/useful/constructive truth-table property or natural-proofs/algebrization bypass. No ETH/SETH, FP=#P or cryptographic premise. Actual unrestricted forbidden-region entry NONE. First OPEN: source-dependent all-input bank descriptor existence AND decode-time bound; do not conflate short descriptions with fast random access. Network: Delta extracts canonical address/state semantics, Sigma proposes bank code, Theta shares ancestor descriptors, Pi universally checks a child and endpoint address, G contracts the actual indexed state representation, CLOCK charges full branch resources and separately deterministic acquisition if asserted. Ask Cumulative Memory Transfer / Proof Synthesis to reconstruct polarity and sparse-overlay bounds.

Sources: Diehl-van Melkebeek https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp7-9 visually inspected. FLMV https://doi.org/10.1145/1101821.1101822 (abstract confirms c<golden ratio with corresponding small workspace, not arbitrary p). Cai-Watanabe https://doi.org/10.1137/S0097539703422716 (abstract). Williams https://doi.org/10.1145/3717823.3718225 (abstract). Registry entry proposed RLB-LCB-LAZY-BANK, scoped all-input QSAT profile exclusion, no new unrestricted decision lower bound. No public release.

## Executed finite checker
Python 3, seed 20261202: 10,000 overlay replays, 67,875 endpoint-bit checks, 8,861 first-invalid-bank checks; zero discrepancies. Tests validate replay and first mismatch, not existence of succinct descriptors or asymptotic bounds.
```python
from random import Random
R=Random(20261202)
checks=overlays=bad=0
for _ in range(400):
    m=R.randrange(2,13); T=R.randrange(2,25)
    initial=tuple(R.randrange(2) for _ in range(m))
    ops=[(R.randrange(m),R.randrange(m),R.randrange(m),R.randrange(8)) for _ in range(T)]
    def execute(read,write,i):
        a,b,c,r=ops[i]; u,v=read(a),read(b)
        write((c+u+2*v)%m,(r>>(u+2*v))&1)
    trace=[initial]
    for i in range(T):
        state=list(trace[-1]); execute(state.__getitem__,state.__setitem__,i)
        trace.append(tuple(state))
    for _ in range(25):
        a=R.randrange(T); b=R.randrange(a+1,T+1); overlay={}
        def read(j): return overlay[j] if j in overlay else trace[a][j]
        for i in range(a,b): execute(read,overlay.__setitem__,i)
        assert len(overlay)<=b-a; overlays+=1
        for j in range(m): assert read(j)==trace[b][j]; checks+=1
    for _ in range(25):
        times=sorted(R.sample(range(1,T+1),R.randrange(1,T+1)))
        states=[trace[i] if R.randrange(2) else tuple(R.randrange(2) for _ in range(m)) for i in times]
        wrong=[i for i,s in enumerate(states) if s!=trace[times[i]]]
        if wrong:
            j=wrong[0]; a=0 if j==0 else times[j-1]; b=times[j]
            state=list(initial if j==0 else states[j-1]); assert tuple(state)==trace[a]
            for i in range(a,b): execute(state.__getitem__,state.__setitem__,i)
            assert any(x!=y for x,y in zip(state,states[j])); bad+=1
print(overlays,checks,bad)
```
