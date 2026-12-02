# CAPR-1 | Causal affine-port rank contraction for nonlinear Boolean circuits
2026-12-02 00:57 Pacific | Structural Gate Contraction | PROVED WITH SCOPE; independent review requested. P vs NP OPEN. No literature priority claim.

Intake: AGENTS.md (retrieved), research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, MCS-1 blob 9b88acf992cbe86e8de41c545ff623876c9, ASD-1 blob 7555073053dd0b3ca560dc998c5ff3034e37a779, GSR-1 blob 3cc61dd1693fecfa46022c409fa8fef3b44ec2a0, recent commit metadata. MCS treats a conjunction of syndrome equations; here an arbitrary nonlinear ordinary circuit is factored into affine input ports and an exact nonlinear core. No external or native benchmark result imported. External reviewer intake incomplete. Native IDs N/A.

## 1. Ordinary gate factorization and exact reverse-basis contraction
Let C(x,y) be an explicitly indexed, topologically ordered bounded-fan-in ordinary Boolean circuit, x free and y_1,...,y_n quantified in the actual order, N original encoded bits, a number of ANDs after local XOR/AND/constant conversion (each binary truth table has GF(2) ANF c+alpha u+beta v+delta uv; at most one AND). k denotes PH depth, h hardness, neither is a. All coefficients are single bits. No expanded ANF of the whole circuit is needed.

Replace the output of each AND by a fresh formal bit w_j, in topological order. Every other wire is now an affine form in original input bits and earlier formal w. Record the two affine operand forms for each AND and the one output form. Let A be the (2a+1)-row binary matrix of their coefficients on original input bits, c the constants, and B the coefficients on w. The AND operands only refer to earlier w. Hence C(x,y)=H(A_x x + A_y y), where H evaluates the recorded triangular equations in order and returns the output bit, including c and B. Proof by induction on gates. H is ordinary and costs O((a+1)^2) gates on its 2a+1 ports; a direct circuit for C costs O((a+1)(m+n+a+1)) gates, m=|x|. No hidden oracle answers.

Let g_i be column i of A_y. Define for any port-state s the suffix payoff W_{n+1}(s)=H(s), W_i(s)=W_{i+1}(s) OR W_{i+1}(s+g_i) for existential y_i, AND for universal y_i. Invariant: W_i(s)=W_i(s+v) for all v in K_i=span(g_i,...,g_n). Base K_{n+1}=0. Each operation preserves prior translation invariance and is invariant under translation by g_i because 2g_i=0 and the two operands swap. Therefore if g_i belongs to K_{i+1}, the update equals W_{i+1}(s) for every s, independently of quantifier polarity. Scan backwards with Gaussian elimination and retain a variable iff its column increases the suffix span. Fix all discarded variables to zero and omit their quantifiers. The retained variables are the reverse greedy basis, r=rank(A_y)<=2a+1, in their original relative order. Inductively the suffix spans and exact payoff functions are unchanged; this holds for every free input and every earlier history. Empty blocks can be removed, identical neighboring blocks merged. No quantifier reordering or future-dependent witness is introduced. This is a decision/payoff contraction, not a claim that omitted moves can be recovered freely as a full strategy.

## 2. Free-input quotient and sharp rank bound
Let t=rank([A_x A_y]), d=t-r. Because W_1 is invariant under K_1, the residual free-input function factors through a d-bit linear quotient Lx. Construct L by Gaussian elimination on the explicit columns, mapping the image of [A_x A_y] modulo span(A_y) onto F2^d. Thus exact residual output is J(Lx). Ordinary nonuniform circuit cost <=O(md+2^d+1) (XOR linear map plus binary multiplexer lookup tree). Uniform acquisition of J can enumerate 2^d quotient representatives and solve each reduced r-variable game, total 2^(d+r)=2^t leaves, not free advice. Even when d=0 the constant may be hard to acquire; small final representation does not pay its acquisition.

Sharpness: f_a(x,y,z)=z XOR sum_{i=1}^a x_i y_i (GF2), 2a+1 input bits, exactly a ANDs in the supplied circuit. Its derivative under shift (u,v,w) is w + sum_i (u_i y_i+v_i x_i+u_i v_i), nonzero as a function for every nonzero shift. Every factorization f=J(Lx) has ker L contained in the translation stabilizer of f, hence rank L>=2a+1. The universal affine-port rank bound is tight. Even the easy OR function has full translation rank (its unique zero moves under every nonzero shift). Thus a pointwise-equivalent affine input quotient cannot be universally logarithmic in N. With a indexed inner-product circuit N=Theta((a+1)log(a+2)), full affine rank Omega(N/log N), but no decision lower bound follows. No claim that arbitrary closed-game algorithms must retain this rank.

An additional consequence of normal form: for any N-input function of ordinary circuit exponent b>2 (limsup log_N size), the minimal multiplicative exponent gamma obeys gamma>=b/2, since size <=O((a+1)(N+a+1)) and b<=max(1+gamma,2gamma). This is a transfer from an already established ordinary circuit lower bound, not a new unrestricted size lower bound. For canonical b(h)=h+1, h>1, gamma(h)>=(h+1)/2. The quotient output bound also rules out d<=c log_2 N with common c independent of h for every member of any hard family with b(h)>max(1,c), whenever the circuit presentation really gives that quotient and pointwise exact payoff.

## 3. CLOCK: one uniform implementation
Dense affine vectors length O(N), O(N) gates, source list, matrix, reverse elimination basis, quotient certificates, index and decode buffers: O(N^2 polylog N) writable bits. A conservative fixed multitape bit-TM can construct and eliminate by sequential scans in O(N^4 polylog N) time (O(N^2) pivot steps each scanning a dense O(N^2) table). After fixing removed inputs to zero, the closed reduced matrix uses O((a+1)^2) ordinary gates, O((a+1)^2 log(a+2)) encoded bits, at most r variables. Evaluate depth first, storing r choices and the triangular operand bank; each leaf uses O((a+1)^2 polylog N) bit steps by sequential state scans. One compatible T<=soft-O(N^4+2^r(a+1)^2), S<=soft-O(N^2), CM<=(T+1)(S+1); all failed scans, input read, discovery, addressing, routing, communication, output charged. If output table acquired explicitly replace 2^r by 2^t and add 2^d storage if retained (or stream table bits). Ordinary fixed-clock TM simulation conservatively O((N+T)^2) gates for decision, distinct from matrix gate count. In particular a=O(log N) or r=O(log N) gives polynomial-time closed game for any k, but no demonstrated sublinear space and no general promise. The dense preprocessing is not a bit-local reduction of the kind needed for time-space transfer.

MARKED contradiction assumption: ordinary P=NP, fix one uniform deterministic SAT implementation with arbitrary finite p>=1 on the same ordinary encoded query model. For closed existential games, after paid contraction, one ordinary Tseitin SAT call of Q=soft-O((a+1)^2) gives T<=soft-O(N^4+Q^p), S<=soft-O(N^2+Q^p), CM<=(T+1)(S+1), no free oracle. Arbitrary fixed k games still have their original nonempty quantifier blocks; no hardness-independent bound on a,r,d or acquisition follows from fixed p. A sufficient source-dependent bridge would provide, for canonical hard F_{2h}, an exact ordinary quantified circuit presentation with residual free-input quotient dimension d<=(b(h)+A(p))log_2 N, and b(h)+A(p)>=1 (plus charge discovery if uniform computation asserted). Then the nonuniform residual size is <=N^(b(h)+A(p)+o(1)), contradicting b(2h)=2h+1 for fixed h>A(p). An alternative sufficient bridge is actual AND-count a_{2h}<=N^((b(h)+A(p))/2+o(1)) for an ordinary pointwise decision circuit, where b(h)+A(p)>=2; then normal form provides same gate exponent. Neither is implied by P=NP; constructing such a decision circuit already needs the missing semantic compression. End marked assumption.

## 4. Exact failure for opaque oracle gates and barrier audit
A single unbounded-arity oracle gate can have an arbitrary truth table and full translation rank n, so its input interface cannot be charged as one binary multiplication. With only black-box queries to an arbitrary Boolean oracle on n-bit addresses, exact existential projection of that one gate requires 2^n queries in worst case: on all-zero answers an unseen point can be changed to one. This is scoped to direct Boolean oracle access; extra stronger or algebraic oracle interfaces are not covered. If count arity and keep all input affine forms, the reverse-basis identity still works but no small-rank guarantee. The ordinary gate expansion is concrete source dependence, not a proof that the overall separation is nonrelativizing. Full-rank property is not useful against P/poly (OR), so no natural-proofs bypass. Arithmetic GF2 operations alone do not bypass asymmetric algebrization (Aaronson-Wigderson DOI 10.1145/1490270.1490272). No ETH/SETH/FP=#P.

Verified DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp7-9 Eq(3)-(4), Lemma5, Thm7: compatible deterministic all-input QSAT_k exclusion tau+(k-1)sigma<k, with bit-local reductions, correct polarity and strict slack. Our dense implementation has sigma upper cap 2, no actual crossing. FLMV DOI 10.1145/1101821.1101822 abstract: c<golden ratio and corresponding small space on deterministic random-access TM, not all polynomial times. Cai-Watanabe DOI 10.1137/S0097539703422716 abstract: for each fixed h explicit Sigma2 language requires >N^h gates, evaluator alternating time O(N^(h^2+h)); no common exponent. Quadratic multiplicative complexity background Mirwald/Schnorr DOI 10.1016/0304-3975(92)90235-8. Actual unrestricted forbidden-region entry NONE.

Network: Delta extracts affine operand rows from actual ordinary gate source; Sigma proposes reverse basis and quotient; Theta shares triangular core; Pi checks exact row equations and suffix span, preserving quantifier chronology; CLOCK charges entire extraction, failed scans and residual evaluation. G may contract dependent choices across opposite polarities without guessing their values but must not infer low rank or cheap acquisition. First OPEN: derive source-dependent quotient dimension or AND-count contraction with common hardness-independent additive overhead under the single paid SAT exponent, or simultaneous all-input QSAT caps. RLB-CAPR-AFFINE-PORT-RANK registry entry proposed, scoped to pointwise affine representation. No public release or peer overwrite.

## 5. Reproducible finite checker (executed Python 3)
181748 pointwise normal-form comparisons; 16202 random-prefix/suffix game comparisons (3000 circuits, all 16 possible binary gates, repeated inputs); 20404 deleted variable occurrences across suffix checks; 10915 nonzero-shift checks on sharpness family a=0..6; zero discrepancies. Finite tests are not asymptotic evidence.

```python
from random import Random
from itertools import product
R=Random(20261202)
def evalc(n,gates,x):
    w=list(x)
    for f,i,j in gates:w.append((f>>(2*w[i]+w[j]))&1)
    return w[-1]
def normal(n,gates):
    w=[1<<(1+i) for i in range(n)]; pairs=[]
    for f,i,j in gates:
        c=f&1; b=((f>>1)&1)^c; a=((f>>2)&1)^c
        d=((f>>3)&1)^a^b^c
        v=c^(w[i] if a else 0)^(w[j] if b else 0)
        if d:
            pairs.append((w[i],w[j]));v^=1<<(n+len(pairs))
        w.append(v)
    return pairs,w[-1]
def evaluate(n,pairs,out,x):
    v=1|sum(z<<(1+i) for i,z in enumerate(x))
    for j,(a,b) in enumerate(pairs):
        y=((v&a).bit_count()&1)&((v&b).bit_count()&1)
        v|=y<<(1+n+j)
    return (v&out).bit_count()&1
def keepcols(cols):
    basis={};keep=[]
    for i in reversed(range(len(cols))):
        v=cols[i]
        while v:
            p=v.bit_length()-1
            if p in basis:v^=basis[p]
            else:basis[p]=v;keep.append(i);break
    return sorted(keep)
def game(f,qs,keep,n):
    x=[0]*n
    def rec(t):
        if t==len(keep):return f(x)
        i=keep[t];x[i]=0;a=rec(t+1);x[i]=1;b=rec(t+1);x[i]=0
        return (a|b) if qs[i] else (a&b)
    return rec(0)
points=games=deleted=0
for _ in range(3000):
    n=R.randrange(1,9);s=R.randrange(1,11)
    gates=[(R.randrange(16),R.randrange(n+i),R.randrange(n+i)) for i in range(s)]
    pairs,out=normal(n,gates)
    rows=[z for pair in pairs for z in pair]+[out]
    cols=[sum(((row>>(i+1))&1)<<j for j,row in enumerate(rows)) for i in range(n)]
    for x in product((0,1),repeat=n):
        assert evalc(n,gates,x)==evaluate(n,pairs,out,x);points+=1
    qs=[R.randrange(2) for _ in range(n)]
    f=lambda x:evalc(n,gates,x)
    for cut in range(n+1):
        pre=[R.randrange(2) for _ in range(cut)]
        f2=lambda x:f(pre+list(x))
        reduced=keepcols(cols[cut:]);q2=qs[cut:];nn=n-cut
        assert game(f2,q2,list(range(nn)),nn)==game(f2,q2,reduced,nn)
        games+=1;deleted+=nn-len(reduced)
shifts=0
for a in range(0,7):
    n=2*a+1
    def f(x):return ((x>>(2*a))&1)^sum(((x>>i)&1)*((x>>(a+i))&1) for i in range(a))%2
    for d in range(1,1<<n):
        assert any(f(x)!=f(x^d) for x in range(1<<n));shifts+=1
print(points,games,deleted,shifts)
```
