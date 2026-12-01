# USQC-3 and QMO-1: unconditional single-query challenge and acquisition obstruction
2026-12-01 Pacific. PROVED WITH SCOPE; P versus NP OPEN. No assumptions ETH/SETH or FP=#P. Read AGENTS.md, CURRENT_HANDOFF.md and 0625 SQC-1. No native benchmark or external reviewer intake this run.

## Model and primary sources
Fixed k before N grows. Uniform deterministic SAT-oracle controller for all of Sigma_kTIME[N], or one source with proved quasilinear bit-local resource-preserving transfer. Physical clock T=N^(a+o(1)), serialized complete writable configuration S=N^(b+o(1)), explicit query maximum M=N^(beta+o(1))<=S, Q<=T. Use random-access bit model and charged address/serialization/source costs; query tape may retain contents between calls. a>=b>0, b<1. FLMV https://lance.fortnow.com/papers/files/tst.pdf Thm2.1,3.1,5.4,7.11, Lemma4.1; p27 screenshot confirms Thm7.11 printed inclusion error, proof and corollary give necessary tau+(k-1)sigma>=k. Thm3.1 transfers ordinary SAT to NTIME[n], not fixed exponent across PH; Thm5.4 has separate coNTIME and padded-space hypotheses. Williams https://people.csail.mit.edu/rrw/sat-journal-final.pdf Lemma2.6 and Thm4.5, p26 screenshot; induction uses padding before first e<1. Williams 2025 https://arxiv.org/pdf/2502.17779 Thm1.1 p1 screenshot: space-only multitape result; Thm5.1 restricted oracle query length. No simultaneous polynomial runtime general RAM claim.

## USQC-3 (unconditional)
Terminal Sigma3 predicate for endpoint equality or inequality: existentially replay L physical ticks from serialized C, guessing each oracle bit; retain each query snapshot by persistent binary tree path copying on edits, plus bit and length. Branch storage/time soft-O(S+L) for replay and roots. Enforce clock, bounded configuration size, absorbing halt and FAIL. Universally select one invocation i and candidate assignment z. For a claimed NO, check z does not satisfy query (invalid assignments and selectors vacuous, malformed query defined as NO). For a claimed YES, existentially supply a satisfying assignment w and check it, independent of z. Materialize only selected snapshot with soft-O(M) cost. Every failed deterministic endpoint/replay check rejects all branches; false transcripts fail by selecting their first incorrect answer. Correct transcript passes all challenges. Off-path bounded semantics may use total capped transition or the promise-local endpoint lemma in SQC-1. Both equality and inequality admit Sigma3; complement inequality gives Pi3 equality; complement equality gives Pi3 inequality. Each additional checkpoint layer merges interval selector with first block of opposite-polarity predicate, giving both polarities of endpoint verification. Time soft-O(B*S+T/B^(j-3)+M), j>=3. Optimize B=N^((a-b)/(j-2)) when a>=b. Profile f_U(j)=max(beta,b+(a-b)/(j-2)); no SAT-decider exponent or positive witness volume. This dominates all attempts to spend >=1 extra block checkpointing the deterministic solver inside the original SQC-1 challenge: the physical replay has at most j-3 outer layers, and ordinary SAT has a direct 3-block transcript verifier as above. It does not dominate a 2-block SQC with small actual query solver runtime.

For a fixed source k, define C_r(b) by sum_i 2^(-i-1) log[b+(C-b)/(r+i)]=0. Before crossing, repeated class-wide lifting by Lemma2.6 gives A_k=1,e_j=A_j f_j,A_(j+1)=A_j e_j; select min of intact profiles. Negative weighted log potential implies finite crossing. Thus a>=C_(k-2)(b) unconditionally for beta<=b, k>=3. Weighted oracle v>=C_(k-1)(b) independently. D=C_(k-1)(b)-a>0 must satisfy D<=min(beta,C_(k-1)(b)-C_(k-2)(b)) since q<=a and v<=a+beta. This is an upper bound on possible deficit, not proof of its existence.

## QMO-1: actual weighted volume, heterogeneous moments and fresh-write obstruction
Replace coarse q+beta by actual weighted clock U(x)=T(x)+sum_i(1+m_i). Its maximum exponent must be >= C=C_(k-1)(b) by weighted oracle transcript simulation (positive witnesses explicitly checked, negative universal challenge, weighted tick clock; pending query length <= S; clocks enforced even on false checkpoints). When a<C, a fixed complete source with such transfer has a worst-case subsequence with V=sum_i(1+m_i)>=N^(C-o(1)). For class-wide (not single complete source), read statement as for every epsilon>0 some language/controller has arbitrarily large inputs with V>=N^(C-epsilon); uniform upper bound smaller than C would contradict the same lower bound. Q<=N^(a+o(1)), hence beta>=D=C-a and Q>=N^(C-beta-o(1)) on that subsequence. Any length threshold theta<D yields short query traffic <=N^(a+theta+o(1))=o(N^(C-o(1))); long query traffic carries exponent >=C. Ratio V/T>=N^(D-o(1)). If each query is independently written in full, then V=O(T) (charge explicit initialization/write, no free virtual input), contradicting D>0. Thus contraction through fresh independent queries cannot yield this physical deficit; retained query representations, cheap edits or another genuinely charged nonstandard construction are necessary. This is model-specific, not an unrestricted algorithm lower bound.

For p>=1 (an arbitrary real parameter here), size-power moment J_p=sum_i(1+m_i)^p satisfies by convexity J_p>=V^p/Q^(p-1), so hard-input moment exponent mu_p>=C+(p-1)D. If v is actual weighted exponent, upper bound mu_p<=v+(p-1)beta. Lower bound is on the SIZE-POWER accounting envelope, NOT actual SAT machine runtime; caching, faster on particular queries or a different implementation can escape. Under contradiction hypothesis P=NP with one fixed finite p,u, evaluating every invocation independently gives a simultaneous profile tau=max(a,mu_p) (up to bit-access overhead), sigma=max(b,beta,beta*u). To certify direct FLMV exclusion using this particular size-power upper envelope with sigma>=b, it is necessary that (p-1)D < D_k(b)-C, D_k(b)=k-(k-1)b. Previous frontier estimate D_k(b)-C<=2(1-b)/(k-1) gives restrictive necessary condition on this certification method, not a lower bound on solver runtime. If q+beta=v dominates in the coarse original W_O, direct W_P<k requires beta(p-1)<D_k(b)-v-(k-1)(sigma-b). If a dominates, this last inequality is not justified without the q+beta=v premise. No combination of independent time/space minima.

## Exact arithmetic test executed using BigInt fractions
k=8,a=q=133/50,b=71/100,beta=14/25,p=2,u=1. Old mixed f=min(f_O,f_D,f_Q); new includes f_U. Old e_j>=1 through j=12 with A_12*b>1, a sufficient exact all-depth survival certificate (all f>=b and A grows once A*b>=1). New crosses at j=11, e=277519581271640493/280000000000000000. f_U alone suffices in this example. These are hypothetical caps; no actual compiler or benchmark measured. Reproduce:
```python
from fractions import Fraction as F
k=8; a=q=F(133,50); b=F(71,100); beta=F(14,25); p=2; u=1
v=max(a,q+beta); tau=max(a,q+beta*p); sigma=max(b,beta,beta*u)
for mode in ('old','new'):
    A=F(1)
    for j in range(k,30):
        o=b+(v-b)/(j-1); d=sigma+(tau-sigma)/j
        h=max(beta*p,b+(a-b)/(j-1))
        g=max(beta,b+(a-b)/(j-2))
        f=min(o,d,h) if mode=='old' else min(o,d,h,g)
        e=A*f
        print(mode,j,e,float(e))
        if e<1:
            assert mode=='new' and j==11 and e==F(277519581271640493,280000000000000000)
            break
        if A*b>=1:
            assert mode=='old' and j==12
            break
        A*=e
    else: raise AssertionError('no certificate')
```

## First OPEN
Derive actual controller with a<C, beta->0 and b bounded below from P=NP alone, including adaptive dependency acquisition and query edits. In the strict fresh-write model such a family is already ruled out unconditionally. In retained-query model, target an exact semantic construction which reuses representations without charging virtual input as free; establish distinct query moments and physical clocks together. Qualitative PH collapse and mutual reductions do not imply the necessary caps. No pvsnp writes, no changes to agents. Independent reconstruction requested.
