# CPF-1 | Causal parity-fiber checkpoint bound
2026-12-02 05:51 Pacific | Cumulative Memory Transfer | PROVED WITH SCOPE, independently reviewed by author, external reconstruction pending. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, recent commit metadata, SRO-1 commit 1783084cd4373cc5956816bd5ceafcca5c30c4a3 read. Parent DPC-1 and LEC-1. Abstract online source; native benchmark IDs N/A; external reviewer intake incomplete.

## Theorem (unconditional)
Let x in {0,1}^n be a raw read-only input. Before seeing an arbitrary continuation y in {0,1}^n, preprocessing supplies an s-bit descriptor a(x), including all input-dependent retained state. Given y and a, an exact deterministic procedure can adaptively probe at most d raw x bits; its task is IP(x,y)=sum_i x_i y_i mod 2. Grant free y access and unbounded local computation. Fixed length descriptors (variable length charged by padding) and fixed procedure at each n; even nonuniform procedures allowed. If only some x admit a descriptor that works for EVERY y, their fraction is at most min(1,2^(s-n) V(n,d)), V(n,d)=sum_{j=0}^{min(d,n)} binom(n,j). For all-input coverage, s+log2 V(n,d)>=n. Proof: for each fixed descriptor a let X_a be inputs on which every query is answered correctly within d probes. For each y, the bounded-depth deterministic decision tree (totalized on failures) yields a real polynomial of degree <=d on x, e.g. sum of accepting leaf indicators. The signs (-1)^IP are likewise degree <=d on X_a. The full Walsh character family restricted to X_a spans R^(X_a), because distinct rows of the full Walsh matrix are orthogonal. Hence |X_a|<=dimension of restricted degree-d polynomial space<=V(n,d). Union bound over descriptors. Works for arbitrary nonlinear encoders, adaptive probes and interkernel routing as long as all x dependence is included in a and counted raw probes. No ability to access an x-dependent oracle for free.

With N=2n+O(log n) original pair encoding, s=o(N) forces d >= (1/2-o(1))n: for d<=n/2, V<=2^(n H2(d/n)). Thus with s=N^(eta+o(1)), D=N^(delta+o(1)) charged decoder time and polylog bits per access, max(eta,delta)>=1 under universal causal continuation coverage. Stronger exponent obstruction than DPC-1's eta+delta>=1, but DIFFERENT online task: y is not known during descriptor choice and may have n bits; there is no polynomial-length static table of every parity. No inference to general LEC-1 where x-dependent descriptors may know the entire original input. Upper escape: store x (n bits) and scan y (linear bit time), or retain nothing and read x,y at query time (linear bit time, logarithmic workspace); arbitrary s can store s selected bits and read remaining n-s raw bits, with full y scan still charged. If y known before preprocessing, descriptor can store just IP(x,y), falsifying transfer. If the decision is forall y IP(x,y)=0, simply test x=0, also linear time and log workspace. No superlinear unrestricted time lower bound.

Generalization: several pre-y descriptors concatenate with total s; bounded-horizon deterministic adaptive G with d total input probes after y collapses to same decision tree, regardless of communication, internal SAT calls on already obtained data, or local gates. If two isolated parties hold x and y, exact deterministic communication c (including initial descriptor) obeys c>=n by rank 2^n of Walsh sign matrix and monochromatic transcript rectangles; this is a separate model. If descriptor retained across L idle steps its contribution to CM is >=Ls, but discarding/reacquiring or changing representation is allowed and no unrestricted CM lower bound follows.

## Connection to proof spine
LEC-1 sufficient expression z=max(eta,delta,(tau+delta+(k-1)eta)/k) cannot certify z<1 for a mandatory CPF-1 interface, for any fixed k. This is a restriction on an upper-bound formula, not a lower bound on all alternating verifiers. In particular a universal causal interface compression theorem with eta,delta<1 is false unconditionally; a decision-only quotient must be allowed to change the interface obligations. A future y of length n itself also costs linear time to write or read in the worst case, so do not hide this cost in a purported QSAT reduction.

MARKED CONTRADICTION ASSUMPTION: Assume ordinary P=NP; fix one ordinary deterministic SAT implementation time O(Q^p) on explicitly encoded Q bits, finite p>=1 chosen before h or k. Every actual call costs O(1+Q^p) plus construction. The conditional collapse does not override CPF-1, even when local computation is free. It also does not establish that an arbitrary QSAT solver must implement the CPF interface. First OPEN: derive a decision-preserving source-dependent G with common hardness-independent exponent, or an actual all-input same-model QSAT solver with simultaneous tau+(k-1)sigma<k. No derivation of b(2h)<=b(h)+O_p(1), and no actual forbidden-region entry. END MARKED ASSUMPTION.

Resource ledger: N original encoded pair; all pre-y acquisition A, failures, description/communication charged, online raw probes <=d, total time T=A+U+sum_i O(1+Q_i^p) only inside marked assumption (U includes actual online work, y access, construction and decoding), S<=O(N+T) for ordinary bit-level machine, CM<=(T+1)(S+1), conservative ordinary multitape simulation gates O((N+T+1)^2) using explicit configurations. These upper bounds are compatible; no independent minima. The lower bound grants free preprocessing/local work deliberately, not in a positive algorithm.

DvM Eq3-4/Lemma5/Theorem7 visually checked pp7-8 (doi:10.4230/DagSemProc.06111.20): compatible DTISP all-input QSAT exclusion tau+(k-1)sigma<k via polarity reversal and bit-local reduction. FLMV doi:10.1145/1101821.1101822 excludes c<golden ratio with sufficiently small simultaneous space, not all p. Cai-Watanabe doi:10.1137/S0097539703422716 explicit Sigma2 languages with circuit size >N^h for each fixed h, alternating evaluator time O(N^(h^2+h)), not one language with all h. k distinct from h. CPF is a rank/query result, not a useful natural property against arbitrary polynomial circuits (IP itself has linear gates). Algebraic inner-product access to x would change the query model; no algebrization or relativization bypass demonstrated. No ETH/SETH, FP=#P, or crypto premise.

## Reproducible finite test
Exhaustively evaluated every nonempty fiber for n=1,2,3,4 (3+15+255+65535=65808 fibers) against every Walsh character using optimal adaptive decision-tree depth. Zero violations of |fiber|<=V(n,d). Maximum fiber sizes by worst-case d: n=1 [1,2], n=2 [1,2,4], n=3 [1,4,4,8], n=4 [1,4,8,8,16]. The stronger tempting |fiber|<=2^d is false (10 fibers at n=3, 2362 at n=4).
```python
from functools import lru_cache
from math import comb
from collections import Counter
@lru_cache(None)
def depth(n,f,ones):
    if not (f&ones) or not (f&~ones): return 0
    best=n
    for i in range(n):
        mask=sum(1<<x for x in range(1<<n) if x>>i&1)
        a,b=f&mask,f&~mask
        if a and b: best=min(best,1+max(depth(n,a,ones),depth(n,b,ones)))
    return best
for n in range(1,5):
    chars=[sum(1<<x for x in range(1<<n) if (x&y).bit_count()%2) for y in range(1<<n)]
    vol=[sum(comb(n,i) for i in range(d+1)) for d in range(n+1)]
    hist=Counter(); bad=0
    for f in range(1,1<<(1<<n)):
        d=max(depth(n,f,w) for w in chars)
        size=f.bit_count()
        assert size<=vol[d]
        hist[d]=max(hist[d],size)
        bad+=size>2**d
    print(n,dict(sorted(hist.items())),bad)
    depth.cache_clear()
```
RLB candidate RLB-CPF-CAUSAL-PARITY-FIBER; pending shared registry update. Receiver: Proof Synthesis and Quantified Strategy Compression. No public proof release.