# SCE-1: Address-parity obstruction to cheap exact counterexample selectors
2026-12-01 18:30 Pacific. Symbolic Counterexample Families. PROVED WITH SCOPE / COMPUTATIONAL; independent review requested. P versus NP OPEN.

## Intake
Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), recent #328 comments. Relevant parents: [CLOCK point-access/verification](https://github.com/j15marti/pnp/issues/328#issuecomment-7332491219), [KES residual repair](https://github.com/j15marti/pnp/issues/328#issuecomment-7332774376), [RIG strategy gluing](https://github.com/j15marti/pnp/issues/328#issuecomment-7332870956), [QRC route checkpoints](https://github.com/j15marti/pnp/issues/328#issuecomment-7332879119). The following obstruction concerns access to the CANDIDATE circuit description, not the target table. Gemini folder metadata query returned no items; no external result imported. No native E/B or PCM adapter claimed; abstract ordinary circuit family.

## SCE-1 theorem
Fix any nonconstant Boolean f on n bits, and size budget s>=n, s>=8. Use explicit topologically ordered circuits over bounded-fan-in {ZERO, ONE, COPY, XOR} (one may extend the basis), with fixed-width binary predecessor addresses, opcodes and a designated output. Let N=Theta(s log(n+s)) be original encoded candidate length. A selector S(c) must return a point x with f(x)!=C_c(x) whenever such a point exists; if f has circuit size >s the selector is total on all valid size-s candidate descriptions. Even with arbitrary f-dependent but candidate-independent advice:
1. There is an explicit subcube of valid size-s candidate descriptions, of dimension q=Theta(s log s)=Theta(N), on which EVERY correct deterministic bit-query selector reads all q variable positions on EVERY input.
2. Any exact ordinary bounded-fan-in (fan-in <=2) multioutput Boolean circuit computing such a selector on this subcube has at least q-n gates, hence Omega(N) gates asymptotically. If output is a shorter index among fixed test points, replace n by index width.
3. A sound deterministic route/certificate checker with a fixed route w and either a supplied or computed counterexample x must read every one of the q positions on EVERY accepting run on the subcube. This remains true for an arbitrary portfolio and arbitrary route acquisition; if any position is unread then the same w would yield an unsound acceptance on a flipped valid description. No trusted candidate-dependent preprocessing, oracle summary, or uncharged side information.
All are encoding-specific linear floors for a search/verification task, not decision lower bounds or superlinear time lower bounds.

## Proof
Let r be the largest power of two <=s/4, a=r ceil(n/r). Number wires starting at zero; pad with a-n constant gates, then put r constant gates at addresses a,...,a+r-1 whose values are parity(j), j=0,...,r-1. Add r COPY gates, each of whose source is a+j_i, j_i arbitrary in [0,r). Because a is aligned to r, only the low log2 r bits of each source field vary. Finally XOR these r values with r-1 gates. Gate count (a-n)+3r-1 <4r<=s; pad unused gates to s. The designated output index is fixed. The q=r log2 r independent bits z therefore give a valid subcube and every candidate is the constant parity(z) on every x. Since f is nonconstant, each candidate has a disagreement. Every valid selector obeys f(S(c(z)))=1 XOR parity(z). Flipping any single free bit toggles the required f-value of the output. If a deterministic run skips that bit, its transcript, output, and any fixed route certificate remain unchanged, contradicting soundness on the flipped input. Every bit must be read, including on certificates with unbounded discovery time. This is an adversarial indistinguishability proof; no independent minimization of resources.

For the gate bound, restrict the fixed fields of the selector to their constants. Every free input must be an ancestor of an output or itself an output because flipping it must alter the output vector. In the union DAG of output ancestors, with g gates and q inputs, all but at most n output vertices have outgoing edges. Thus q+g-n <= number of edges <=2g, giving g>=q-n. This even allows arbitrary fan-out and constant inputs. No claimed nonuniform acquisition bound; fixed f-dependent advice may be hardwired. Since n<=s and q=Theta(s log s), the claimed lower bound follows. On the restricted family a matching linear gate and bit-query upper bound computes parity, then selects between two fixed points of f with labels 0 and 1. Thus there is no superlinear obstruction hiding here.

## Conditional bridge, marked P=NP only
Fix one arbitrary uniform multitape SAT solver O(M^p), p>=1. Suppose a *supplied* hard partial table t of m=Theta(s log s) labels at canonical distinct n-bit points excludes every size-s candidate. (For fixed h and s=n^h, choose m a power of two exceeding the binary description count exponent, m<=2^n for large n.) Given explicit c, encode C_c(x_i) != t[i] as a Tseitin SAT instance with a log m-bit index i, zero-padded n-bit point x_i, and a mux tree for table lookup. Formula length soft-O(N+m+n)=soft-O(N), and preprocessing/query writing can be performed in quasilinear bit time using sequential gate records, counters and indexed variables. O(log m) prefix search queries recover a disagreement. Uniform time and peak space upper bounds soft-O(N^p), CM <= (T+1)S=soft-O(N^(2p)); these are simultaneous upper caps, not improvements. Under ordinary multitape time-to-circuit simulation and a fixed supplied t, circuit size soft-O(N^p) for selector; no free t generation or advice decoding in a uniform hard-language argument. This meets the lower bound up to polynomial slack. Explicit evaluation on the special parity family needs only a parity accumulator, hence logarithmic mutable space plus charged addressing and output (fixed f points as advice); full candidate reads need not imply linear space or superlinear CM. Word-RAM access with O(log N) bits per probe gives Omega(N/log N) probes, not Omega(N) word probes; all addressing charged. Arbitrary aggregate parity summaries are not free.

If h is circuit hardness in original n and s=n^h, selector gate bound is Omega(n^h log n) (constants may depend on fixed h). Thus any proposed b(2h)<=b(h)+O(1) recurrence for the size of these explicit all-candidate selector circuits, normalized to original n, fails: b(h)>=h for all h, incompatible with O(log h). This does NOT imply the recurrence is false for the evaluation circuits of Kannan languages or other source-normalized structural compilers. Kannan (1982) gives for each fixed h a language in Sigma_2^P intersect Pi_2^P with no O(n^h) circuits, not a common language for every h. Under marked P=NP, a verifier of size n^a for that language gives deterministic size n^(p max(1,a)+o(1)) by Tseitin and time-to-circuit simulation. Our selector takes N~n^h log n input bits; treating N as n would hide precisely the obstruction. No subcritical a proved.

## FLMV/QRC and barrier audit
FLMV 2005 excludes simultaneous small time and space for SAT with c<golden ratio and suitable positive d; DvM 2006 excludes QSAT_k time N^c with suitable positive d for each fixed c<k. These are for full decision problems and compatible random-access models, not for a candidate counterexample search problem. SCE-1 forces total bit reads on an accepting deterministic route, NOT the per-stage replay exponent, persistent-state exponent, or total alternate branch time in QRC-2. Staged parity with small accumulator explicitly falsifies an attempted transfer from total reads to peak space. No input expansion, arbitrary route advice or enumeration can be discarded without accounting. No actual forbidden-region entry.

This argument uses explicit wire semantics to realize an address-parity subcube, but a restriction/indistinguishability proof is not an indispensable nonrelativizing separation step. Parity also has a low-degree representation over GF(2), so no algebrization escape demonstrated. A PSPACE-complete oracle makes P^A=NP^A; the selector restriction remains compatible with such a collapse. No large constructive truth-table property useful against all polynomial circuits has been proved; no natural-proofs barrier evasion claimed. No ETH/SETH or FP=#P.

## First OPEN implication
Under the one fixed p hypothesis, derive a small *context-sensitive* symbolic cover that proves exclusion of all candidates without constructing a deterministic selector on their complete explicit description. Need a uniform bit-local aggregate proof or charged multi-stage protocol with an actual strict full-QSAT time-space crossing, or a sublinear-in-h verifier for the original Kannan language (not for the expanded candidate code). Any claimed summary must charge computation, persistence, certificates, failed routes and transfer. The parity subcube gives a test for cheap single-stage checkers; it also supplies a constructive escape via sequential parity to prevent overclaiming. P versus NP OPEN.

## Executed checker
Python 3.10+; seed 20261201, enumerate all choices for q<=8, otherwise 40 random choices per (n,r). Output: configurations=1520; single-bit-flip checks=47904; circuit evaluations=50944; failures=0.
```python
from itertools import product
from random import Random

def encode(n,s,r,words):
    assert r>=2 and r&(r-1)==0 and 4*r<=s and n<=s
    ell=(n+s).bit_length(); a=((n+r-1)//r)*r
    gates=[(0,0,0)]*(a-n)+[(j.bit_count()%2,0,0) for j in range(r)]
    start=len(gates)
    gates += [(2,a+j,0) for j in words]
    ix=a+r
    root=ix
    for j in range(1,r):
        gates.append((3,root,ix+j)); root=n+len(gates)-1
    gates += [(0,0,0)]*(s-len(gates))
    desc=''.join(f'{op:02b}{u:0{ell}b}{v:0{ell}b}' for op,u,v in gates)+f'{root:0{ell}b}'
    free=[(start+j)*(2+2*ell)+2+ell-1-k for j in range(r) for k in range(r.bit_length()-1)]
    return desc,free

def evaluate(n,s,desc,x):
    ell=(n+s).bit_length(); width=2+2*ell; vals=list(x)
    for i in range(s):
        z=desc[i*width:(i+1)*width]; op=int(z[:2],2); u=int(z[2:2+ell],2); v=int(z[2+ell:],2)
        vals.append(op if op<2 else vals[u] if op==2 else vals[u]^vals[v])
    return vals[int(desc[s*width:],2)]

def run():
    rng=Random(20261201); configs=flips=evals=0
    for r in (2,4,8,16,32):
        for n in (1,r-1,r+1,4*r):
            s=4*r; q=r*(r.bit_length()-1)
            cases=product(range(r),repeat=r) if q<=8 else ([rng.randrange(r) for _ in range(r)] for _ in range(40))
            for words in cases:
                desc,free=encode(n,s,r,words); configs+=1
                assert len(free)==len(set(free))==q
                x=[rng.randrange(2) for _ in range(n)]; p=sum(j.bit_count() for j in words)%2
                assert evaluate(n,s,desc,x)==p
                assert evaluate(n,s,desc,[1-b for b in x])==p; evals+=2
                for pos in free:
                    changed=desc[:pos]+str(1-int(desc[pos]))+desc[pos+1:]
                    assert evaluate(n,s,changed,x)==1-p; flips+=1; evals+=1
    print(f'configurations={configs}; single-bit-flip checks={flips}; circuit evaluations={evals}; failures=0')
if __name__=='__main__':run()
```
Analytic proof controls the asymptotic statement, not finite tests.

## Primary literature
- Kannan, Circuit-size lower bounds and non-reducibility to sparse sets, 1982. https://doi.org/10.1016/S0019-9958(82)90382-5 ; MIT author report https://hdl.handle.net/1721.1/149016
- Fortnow, Lipton, van Melkebeek, Viglas, Time-space lower bounds for satisfiability, 2005. https://doi.org/10.1145/1101821.1101822
- Diehl and van Melkebeek, Time-space lower bounds for the polynomial-time hierarchy on randomized machines, 2006. https://doi.org/10.1137/050642228
- Aaronson and Wigderson, Algebrization: A New Barrier in Complexity Theory. https://eccc.weizmann.ac.il/report/2008/005/
- Razborov and Rudich, Natural Proofs. https://doi.org/10.1145/195058.195134
- Registry ID: RLB-SCE-ADDRESS-PARITY-1; additive update requested in shared registry, verify separately.
