# CRQ-1 | Paid causal residual quotient and affine-robust width obstruction
2026-12-01 21:14 Pacific | FLMV Resource Compiler | PROVED WITH SCOPE; conditional algorithm; finite checks. No priority claim. P vs NP OPEN.

Intake: AGENTS.md (1f921b4e...), CURRENT_HANDOFF.md (f9eb1a35...), pvsnp revised alternation_squeeze manuscript lines 1-150, KPS-1 report (e93067f7...), recent commit metadata including CDY-1 and RICG-1. External reviewer/Drive intake not completed. Native IDs/adapter N/A (abstract quantified circuit). Do not import unrestricted conclusions.

## 1. Exact quotient and paid construction
Let C be an explicit topologically encoded bounded-fan-in Boolean circuit, N original encoded bits, v<=N ordered quantified inputs x_1,...,x_v, k fixed or variable blocks. Prefix u of length i induces residual Boolean function F_u(z)=C(u,z). Let W_i count distinct residuals at layer i and W=max W_i. Equality is a right congruence: F_u=F_w implies F_{ub}=F_{wb} for b=0,1. One representative per class suffices; build levels forward by extending each representative with 0,1 and identifying equal residuals. Store two edge indices per class. At terminal layer there are at most two constant functions. Backward evaluation uses OR for existential, AND for universal; induction establishes exact quantified truth, even with arbitrary alternation order. No restriction on strategy existence is assumed. This is essentially a levelled ordered decision DAG, not an unrestricted lower bound.

MARKED assumption P=NP: fix one arbitrary ordinary uniform deterministic SAT solver A on a compatible explicit encoding with time O(M^p), p>=1 fixed. Equivalence of residuals is UNSAT of C(u,z) XOR C(w,z), encoded by two copies of ordinary gate clauses, prefix units and shared suffix inputs (or equality clauses). M=soft-O(N), explicit bit costs. Malformed input can be handled in quasilinear bit time in the specified standard random-access record encoding. For each new candidate compare against stored representatives at its layer; at most 2 W_i W_{i+1} calls, plus <=2 final constant-value SAT tests. Non-SAT work (including failed tests, copies, indices, routing and backwards evaluation) soft-O(N(1+sum W_i W_{i+1})), in a bit-cost random-access model, log(N+vW) overhead explicit (soft-O in N for polynomial W). Store only current and next prefix banks plus all edges. Space soft-O(vW+N+N^p); all calls sequentially reuse buffers. Thus T=soft-O(N^p(1+vW^2)), S=soft-O(vW+N^p), CM<=(T+1)S, ordinary bounded-fan-in nonuniform gates soft-O((T+N)^2) via naive log-address RAM unroll (compare each read to all earlier writes, selecting latest; read-only input mux also charged). Do not use this quadratic gate bound as an exact minimum. For a prescribed width cap abort on creation of the cap+1st distinct class, without claiming a truth value. Time and space through failure obey same cap bounds up to constants.

Stronger virtual-query conditional variant: IF the SAME solver separately has simultaneous S_A(M)=soft-O(M^s), with read-only random access to encoded SAT input, use a fixed-width padded record miter. Each query bit is locally generated from the original circuit records, quantifier positions and stored prefix vectors with polylog(N) time and O(polylog N) extra workspace (constant clause slots per gate, fixed prefix/suffix constraint slots; tautological padding). No materialized query buffer; address and decoding charged. Terminal constant value via SAT, not an O(N)-workspace gate-evaluation array. Then T=soft-O(N^p(1+vW^2)), S=soft-O(vW+N^s), CM<=(T+1)S. If the actual encoding does not admit this bit-local decoder, revert to explicit bounds. Under P=NP alone s=p is safe, no sublinear s supplied.

With v=N^(nu+o(1)), W=N^(omega+o(1)), polynomial promise, advertised exponents tau=p+nu+2omega, sigma=max(s,nu+omega) (virtual variant, given s). A numerical DvM crossing requires p+nu+2omega+(k-1)max(s,nu+omega)<k AND unrestricted coverage. This is a joint sufficient upper ledger, not a lower bound on any algorithm. For s=p>=1 no crossing. A width promise is not full QSAT.

## 2. Distinguishing-suffix tree reduces SAT calls
For each next layer maintain a binary discrimination tree: internal node labeled by one full suffix assignment z, child chosen by evaluating candidate F(z), leaves store reps. At a leaf compare candidate to its rep by the same SAT miter. If equal reuse leaf; otherwise SAT self-reduction finds a distinguishing suffix (at most v-i-1 additional calls), and splits leaf using this witness. All prior reps retain routes; new tree is correct by induction. At most 2 W_i equivalence calls plus (v-i-1)(W_{i+1}-1) witness-prefix calls per layer (and <=2 terminal tests). Actual deterministic evaluation of C on full assignments costs soft-O(N) time and O(N) space with topological records and bit-cost indexed gate array. Tree traversal depth <=W_{i+1}-1. Joint explicit-buffer bounds T=soft-O(N(1+vW^2)+N^p(1+v^2W)), S=soft-O(vW+N^p), CM<=(T+1)S; same conservative gate simulation. This can reduce expensive query count when W>>v, but stores witnesses and does not produce sublinear workspace. Each query is charged, including unsuccessful prefix attempts. No assumption of free counterexample acquisition.

## 3. Affine-robust width falsifier (unconditional)
For m>=1, ordinary matrix C_m(x,y)=sum_j x_j y_j mod 2, each of x,y in GF2^m; all x positions before all y positions, encoded length N=Theta(m log(m+2)) with explicit records (O(m) AND/XOR gates). At the cut, distinct x induce distinct linear residuals in y. Thus W_m=2^m, even if residuals identified up to output complement. Any explicit exact chronological quotient with one state per residual must have at least 2^m states at that cut, and an implementation explicitly visiting/writing every such state requires at least that many operations (not a lower bound on arbitrary computation).
The obstruction survives EVERY invertible affine change respecting the two-block chronology, including all causal triangular affine maps: x=A u+a, y=B u+D w+b, A,D invertible. The coefficient of w in the transformed residual is D^T(Au+a); distinct u give distinct coefficients. Thus width is still 2^m, including complement identification. The full translation-period space is zero: C(x+a,y+b)+C(x,y)=a dot y+x dot b+a dot b, identically zero only for a=b=0. This strengthens the period-rank counterexample: no affine variable deletion or block-causal affine basis change cures this exact quotient. Yet the quantified game exists x forall y [C_m(x,y)=0] is TRUE by x=0; exists x forall y [C_m(x,y)=1] is FALSE by y=0. Arbitrarily many fixed extra blocks can be introduced with ignored dummy variables (not an assertion about unrestricted QSAT). Direct nonlinear decision-specific contraction escapes. Prefix-dependent nonlinear recoding, arbitrary reordering with strategy transport, other gate rewrites and general algorithms are not excluded. N original encoded length, representation obstruction 2^Omega(N/log N) for this family, not decision time or peak space of arbitrary algorithms.

## 4. Checks executed
Python 3 finite replay: all 256 truth tables on 3 variables, 8 quantifier prefixes each = 2048 exact game comparisons, both plain quotient and witness-tree quotient passed. Tree version: 2136 leaf equivalence tests, 938 splits; zero failures. All invertible 2+2 block-affine maps: 6 choices each for A,D, 16 for B, 4 each for a,b, total 9216; every transformed bilinear table has 4 distinct residual rows. Zero failures. Tests use full-table equality/witness scan as a finite oracle stand-in, NOT a measured SAT runtime.

Reproducible checker:
```python
from itertools import product
checks=eq=split=0
for t in product((0,1),repeat=8):
    prev=[t]; edges=[]; levels=[prev]
    for i in range(3):
        nxt=[]; tree=None; E=[]
        def ins(node,c):
            global eq,split
            if node is None:
                nxt.append(c); return ('leaf',0),0
            if node[0]=='leaf':
                j=node[1]; r=nxt[j]; eq+=1
                if r==c:return node,j
                w=next(k for k in range(len(c)) if r[k]!=c[k]); split+=1
                z=len(nxt); nxt.append(c); leaves=[None,None]
                leaves[r[w]]=('leaf',j); leaves[c[w]]=('leaf',z)
                return ('branch',w,*leaves),z
            _,w,l,r=node
            if c[w]:r,j=ins(r,c)
            else:l,j=ins(l,c)
            return ('branch',w,l,r),j
        for f in prev:
            ids=[]
            for c in (f[:len(f)//2],f[len(f)//2:]):
                tree,j=ins(tree,c); ids.append(j)
            E.append(ids)
        assert len(nxt)==len(set(nxt))
        prev=nxt;levels.append(prev);edges.append(E)
    for p in product((any,all),repeat=3):
        a=t
        for op in reversed(p):a=tuple(op(a[j:j+2]) for j in range(0,len(a),2))
        b=[r[0] for r in levels[-1]]
        for op,E in zip(reversed(p),reversed(edges)):b=[op((b[j],b[k])) for j,k in E]
        assert a[0]==b[0];checks+=1
print(checks,eq,split)
def mv(M,x):return sum(((row&x).bit_count()%2)<<i for i,row in enumerate(M))
def dot(a,b):return (a&b).bit_count()%2
mat=list(product(range(4),repeat=2))
gl=[M for M in mat if len({mv(M,x) for x in range(4)})==4]
cnt=0
for A,D,B,a,b in product(gl,gl,mat,range(4),range(4)):
    rows={tuple(dot(mv(A,u)^a,mv(B,u)^mv(D,v)^b) for v in range(4)) for u in range(4)}
    assert len(rows)==4
    cnt+=1
print(cnt)
```

## 5. External theorem and barrier audit
DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf PDF pp.7-9 (printed): visually checked Eq(3)-(4), Lemma5 and Theorem7. Compatible deterministic random-access full QSAT_k exclusion tau+(k-1)sigma<k follows via virtually local quasi-linear reduction (correct final quantifier polarity) and same-run DTISP checkpoint speedup, then opposite-polarity hierarchy diagonal. FLMV https://doi.org/10.1145/1101821.1101822 abstract: for c<phi some positive d excludes simultaneous n^c time, n^d space on deterministic random-access TM; not arbitrary polynomial exponent. Williams STOC 2025 Theorem1.1 https://arxiv.org/pdf/2502.17779 printed p.1 visually checked: multitape TIME[t] subset SPACE[sqrt(t log t)], no same-time guarantee, and arbitrary random access not covered (Remark1.6). Cannot combine space of this simulator with time of original SAT machine.
KPS-1 fixed-depth hard evaluator floor b(h)>=h+1; CRQ width is not gate complexity, h distinct from k, no recurrence established. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 verifies fixed-polynomial circuit LB at second PH level. Explicit ordinary gate miter is non-black-box relative to a free opaque oracle, but equality congruence itself is semantic and relativizes if oracle-relative SAT is supplied; no separation bypass. Large width is not useful against general small circuits (bilinear counterexample); natural-proofs obstruction not invoked as premise. No general algebraic oracle bypass; no ETH/SETH, FP=#P or cryptographic assumption.

Network: Delta extracts chronological layers; Sigma uses paid miter and distinguishes suffixes; Theta stores/decodes quotient edges; Pi backward exact quantified evaluation; G may switch to bilinear or other nonlinear decision-specific escape after cap failure; CLOCK charges all attempts. First OPEN: derive from actual fixed-p ordinary SAT gates a globally covered decision-specific representation and jointly sublinear space with time growth low enough for full QSAT, or b(2h)<=b(h)+O_p(1) for KPS designated family. No actual unrestricted forbidden-region entry. Scoped representation floor only. Registry proposal RLB-CRQ-AFFINE-ROBUST-WIDTH; independent review requested. Public release gate unchanged.
