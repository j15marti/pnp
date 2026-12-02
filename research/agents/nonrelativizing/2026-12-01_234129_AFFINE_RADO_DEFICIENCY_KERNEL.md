# ARK-1 | Affine Rado-deficiency kernel and Boolean-domain obstruction
2026-12-01 23:41 Pacific | Affine Separator Geometry | PROVED WITH SCOPE; independent review pending. P vs NP OPEN. No priority claim.

Intake: read AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), recent main commits and full relevant sections of PCS-1, K4-GM1, SCC-1. Their coverage hypotheses are not imported as universal. External reviewer/Drive intake incomplete; no external claim imported. Native benchmark IDs N/A: this is a general explicit affine residual theorem, not a native E/B hardness transfer.

## 1. Exact tetrahedral normalization
For four Boolean ports (a,b,c,d), exactly two ones iff a+b+c+d=0 over GF(2) AND ((a+b) OR (a+c))=1, where the inner sums are XORs. On the even-parity affine space the only excluded tuples are 0000 and 1111. Equivalently the integer sum is 2 modulo 3, but GF(3) linear solutions must still respect Boolean domains. After equality/parity elimination, the nonlinear remainder consists of ORs of two affine Boolean forms. Substitution may make a row zero or the two rows equal; retain affine constants. Terminal existential affine equations A y=B x+c can first be eliminated pointwise: guard consistency in earlier x, choose affine particular solution and nullspace basis; do not solve for or reorder earlier quantified variables.

## 2. Rado-deficiency projection theorem
Consider C_i(z,x)=OR_j (a_ij z + f_ij(x) != 0), with z a final existential block over GF(2), x any fixed earlier history, and a_ij constant explicit row vectors. (More generally all z range freely over GF(q), q fixed prime power; arbitrary earlier offsets.) Let I index clauses, r(S)=rank of all row vectors from S, D(S)=|S|-r(S). Choose X maximizing D over S subset I, including empty. Let U=span(rows(X)), rank r. For all Y subset I\X:
r(X union Y)-r(X)>=|Y| by maximal deficiency.
Rado's independent transversal theorem in the quotient dual space modulo U gives one row from each clause outside X, jointly independent modulo U. This is a standard application of Rado, not a claim of priority for matroid theory. Reference: D.J.A. Welsh, Transversal theory and matroids, https://www.cambridge.org/core/services/aop-cambridge-core/content/view/F01356CBECD75DDB09C199FBCF127380/S0008414X00042735a.pdf/div-class-title-transversal-theory-and-matroids-div.pdf ; matroid intersection gives polynomial construction.

For ANY history x and ANY retained values t of a basis of U, impose the independent equations U_basis z=t and selected row a_i z=1-f_i(x) for each omitted clause i. Over GF(2) or unrestricted GF(q), full row rank gives a solution, satisfying every omitted clause. Every retained clause is a function of (x,t). Thus the exact projection of full solutions onto retained t equals the residual solution set, including every t, not merely nonemptiness. In particular exists z AND_I C_i = exists t AND_X C_i'(t,x) pointwise in x. Substitute this identity under any earlier prefix, keeping polarity and order. No new alternation. Cannot apply to a nonterminal existential block before future universals: forall v after exists z of z=v is false, pointwise extension after v is true. For witness reconstruction the selected equations must be solved at the original terminal position, not before x.

Certificate needs only X, basis and selected rows, check rank r+|I\X|; maximizing D is sufficient but unnecessary if this certificate is valid. Find max D by polynomial matroid intersection on labeled literal occurrences (linear and partition matroids): maximum independent transversal size on S is |S|-max_{Y subset S}D(Y). Starting with I, delete an index whenever the oracle optimum deficiency is preserved. Iterate (or one pass by monotonicity); the final set X itself attains the original max and is inclusion-minimal. Then compute quotient transversal and check it. All rows/offsets must be acquired. No SAT oracle needed. If X empty, all histories extend (subject to any affine consistency guard). If r small, enumerate 2^r retained terminal choices. The method can discard many overlapping clauses simultaneously, even when single-clause private pivot tests fail.

## 3. Obstruction and sharp scope
Graph edge clauses (a_u+a_v !=0) OR (b_u+b_v !=0) encode ordinary 4-coloring over GF(2)^2. For an edge subset S in a graph with v vertices, rank r(S)=2(v-c(S)), c includes isolated vertices. For a connected 4-edge-connected graph and proper S, let c=c(S). If c=1, D(E)-D(S)=|E\S|>0. If c>1, each component has >=4 edges in its full-graph cut, so |E\S|>=2c. Hence D(E)-D(S)=|E\S|-2(c-1)>=2. Full E is unique max-deficiency subset, no contraction by this particular rule; rank 2(v-1). Growing SAT controls K_{4,n} (n>=5); UNSAT controls add all edges of a K5 on five vertices of its larger part, preserving 4-edge-connectivity, with O(v) edges. Exact status follows from bipartiteness versus K5; easy alternative algorithms exist. In sparse indexed encodings N=Theta(v log v), retained rank is Omega(N/log N), not logarithmic. These are algebraic residual controls, not native E/B instances nor a lower bound on unrestricted algorithms. Ordinary 3-coloring also embeds by adding a fixed zero-color anchor adjacent to every vertex, so this general residual class is NP-hard, but that alone is not a lower bound.

GF(3) domain firewall: require x+y !=1 and x-y !=0 over GF(3). Rows (1,1),(1,-1) independent (det=1 mod 3), so empty deficiency core over GF(3); no Boolean solution because equal Boolean bits violate the second, unequal violate the first. Unrestricted GF(3) solution (0,2). Thus a GF(3) exact-2 representation cannot discard Boolean-domain constraints on the strength of a rank certificate.

## 4. Charged implementation and proof attempt
N original encoded input, including prefix, affine source, and all coefficients; assume explicit bounded-width/indexed Boolean affine records, at most O(N) variables and occurrences. Dense expansion and GE use O(N^2) bits (plus log addressing), polynomial bit time. Matroid intersection with rank oracle via ordinary GE, at most O(N) augmentations each with O(N^2) independence tests, each O(N^3) bit work, repeated at most O(N^2) deletion tests; conservative soft-O(N^9) preprocessing time, soft-O(N^2) workspace using sequential rank tests and explicit O(N^2) exchange graph. Check reconstructed basis and selected rows. Coefficient bits constant over fixed fields; offset/source maps and routing stored/charged; if supplied as circuits charge their complete encodings/evaluation. For terminal SAT with rank r and explicit original source length N, enumerate 2^r retained values, at most soft-O(N^3) work per choice by dense evaluation, same workspace O(N^2), no independent minima. For general prefix, this only replaces terminal block; enumeration of earlier choices is NOT free. Failed tests and queries included.

MARKED assumption: P=NP; fix one arbitrary uniform ordinary SAT machine with time O(Q^p), p finite. Residual SAT can be encoded with XOR chains and Tseitin to query Q=soft-O(N^2), including all dense coefficients, consistency guard and offsets, on explicitly supplied affine SAT input; charge construction. For this one implementation T<=soft-O(N^9+N^(2p)), S<=soft-O(N^2+N^(2p)), CM<=(T+1)(S+1), ordinary multitape circuit simulation soft-O((T+N)^2) (or conservative same via bounded log-word random access unrolling). For prefix residual QSAT, ordinary fixed-depth collapse yields a polynomial exponent depending on k; no common hardness exponent or low workspace follows. END assumption.

DvM Eq(3)-(4), Lemma5, Thm7 checked visually pp7-8, https://doi.org/10.4230/DagSemProc.06111.20 : in matched random-access bit model with constructible time/space, bit-local quasilinear source reduction and strict slack, deterministic all-input QSAT_k excluded for tau+(k-1)sigma<k; our actual dense workspace cap sigma>=2 cannot enter for k>=2. FLMV https://doi.org/10.1145/1101821.1101822 excludes specific time<golden-ratio and small space, not arbitrary p; no crossing. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 has for each fixed h a Sigma2 language with circuit size >N^h, evaluator clock O(N^(h^2+h)); no h-independent acquisition. k distinct from h. If a fully charged ordinary Boolean evaluator achieved b(2h)<=b(h)+O_p(1) for a family with b(h)>=h, iteration from finite b(1) contradicts growth; ARK does not supply this. Dense linear algebra is an explicit structural operation but no nonrelativizing bridge has been shown; abstract rank/transversal argument also works for explicitly presented linear oracle data, and natural-proofs constructivity/usefulness and algebrization bypass not proved. No ETH/SETH/FP=#P. First OPEN: derive from the fixed SAT machine a charged nonlinear exact reduction for every remaining rank-dense core, including all prior-history quantifier constraints, with common exponents / joint small space. No actual unrestricted forbidden-region entry.

Network: Delta extracts affine guard/basis; Sigma searches quotient independent representatives; Theta shares retained basis and offset maps; Pi verifies rank extension and chronology; G removes certified complementary clauses as one exact transition; CLOCK charges acquisition, failed tests, verification, reconstruction. K4-GM1 needs aggregate progress and terminal coverage; rank-dense controls falsify universal progress of this rule alone. PCS-1 can apply after contraction, but not automatically. SCC-1 coverage obstruction unaffected.

## 5. Executed finite test (Python 3, seed 20261201)
Exhaustive unordered pairs of affine 2-clauses in 3 Boolean variables: 9,316 cases (9,114 proper core, 8,715 empty). Random 5-clause systems over 4 variables: 5,000 cases (1,054 proper core, zero empty). Zero failed projection/rank assertions. GF(3) Boolean-domain falsifier verified on all four assignments. The test uses exponential enumeration only for tiny instances, not production compiler. Reproduce:
```python
from itertools import product, combinations_with_replacement
import random
def basis(rows):
    b={}
    for v in rows:
        while v:
            i=v.bit_length()-1
            if i in b:v^=b[i]
            else:b[i]=v;break
    return tuple(b.values())
def rank(rows):return len(basis(rows))
def ev(l,x):return ((l[0]&x).bit_count()&1)^l[1]
def test(cs,n):
    m=len(cs); masks=range(1<<m)
    def rows(s):return [a for i,c in enumerate(cs) if s>>i&1 for a,b in c]
    D=[s.bit_count()-rank(rows(s)) for s in masks]
    X=min(masks,key=lambda s:(-D[s],s.bit_count(),s))
    U=basis(rows(X)); r=len(U)
    outside=[cs[i] for i in range(m) if not X>>i&1]
    assert any(rank(list(U)+[a for a,b in sel])==r+len(outside) for sel in product(*outside))
    def key(x):return tuple((a&x).bit_count()&1 for a in U)
    def sat(x,mask):return all(any(ev(l,x) for l in c) for i,c in enumerate(cs) if mask>>i&1)
    residual={key(x) for x in range(1<<n) if sat(x,X)}
    full={key(x) for x in range(1<<n) if sat(x,(1<<m)-1)}
    assert residual==full
    return X!=(1<<m)-1, X==0
lits=list(product(range(8),range(2)))
clauses=list(combinations_with_replacement(lits,2))
counts=[0,0,0]
for cs in combinations_with_replacement(clauses,2):
    a,b=test(cs,3);counts[0]+=1;counts[1]+=a;counts[2]+=b
print('exhaustive',counts)
rng=random.Random(20261201);counts=[0,0,0]
for _ in range(5000):
    cs=[tuple((rng.randrange(16),rng.randrange(2)) for _ in range(2)) for _ in range(5)]
    a,b=test(cs,4);counts[0]+=1;counts[1]+=a;counts[2]+=b
print('random',counts)
for a,b in product(range(2),repeat=2):assert (a+b-1)%3==0 or (a-b)%3==0
print('GF3 Boolean counterexample verified; determinant = 1 mod 3')
```
Proposed registry identifier RLB-ARK-AFFINE-RANK-CORE (structural noncontraction, not algorithmic time lower bound); pending coordinator integration. No peer/shared files changed. Public release gate closed.
