# GTC-1 | Gate-level translation-quotient contraction
2026-12-01 19:55 Pacific | Structural Gate Contraction | PROVED WITH SCOPE; conditional acquisition lemma marked separately. Independent review requested; P vs NP OPEN.

Intake: AGENTS.md, CURRENT_HANDOFF.md, pvsnp manuscript blob c043828600f3f38c5b159c020195c954c6b359da (first 80 lines), peer SUT-WF-1 and CSHW-1 (recent role logs), recent commit metadata including CM-BAC-1 and length-descending oracle red team. Gemini Drive direct parent metadata query returned empty; nested/external intake incomplete. No native benchmark adapter used. Sources: Kannan MIT abstract, Calik/Turan/Peralta NIST 2020 abstract (related known multiplicative-complexity versus linearity dimension, no priority claim), FLMV and Diehl-van Melkebeek published abstracts, Aaronson-Wigderson abstract. All costs below use explicit binary source length N.

## 1. Ordinary gate extraction (unconditional)
Consider an ordinary Boolean circuit C(u,z), u n free bits, z m quantified bits, v=n+m, with explicit variable list and total encoded length N. Convert a fixed finite fan-in-two basis to XOR, NOT, AND and constants at constant gate overhead. Let g count AND gates in the converted circuit. In topological order, treat each AND output t_j as a new formal symbol. Every wire until the next AND is an affine function of original inputs x=(u,z) and already introduced t_j. Record the original-input linear parts of the two operands of every AND, and of the final output. At most 2g+1 rows. Let A be a full-row-rank basis of their span, with rank r<=min(v,2g+1). Each recorded form is a linear combination of A rows. Replacing these parts by their combinations of r input coordinates gives an explicit ordinary circuit F on r bits satisfying C(x)=F(Ax). The affine constants and all dependence on earlier t_j remain. Proof is induction on the gate order. Dense bit vectors, elimination, and replay generation take poly(N) bit time and space; no optimal-circuit search or uncharged coefficient extraction. This is a simple variant of known linearity-dimension bounds on multiplicative complexity; the quantified quotient below is the project contribution.

## 2. Exact quantifier contraction
Write A=[A_U A_Z], let W=im(A_Z), rank s, d=r-s. For a current state space E over GF(2) and a column a representing the next innermost quantified variable, existential elimination replaces H(e) by H(e) OR H(e+a), universal by H(e) AND H(e+a). Either new function is invariant under translation by a, since a+a=0 and OR/AND are commutative. If a=0, the operation is idempotent and vacuous. Otherwise quotient by span(a) and retain all remaining columns in the quotient coordinates. If H already invariant along previous eliminated directions, the new function remains invariant along them. By induction the final response for ANY prefix, including arbitrary alternation, has the form J(P A_U u), where P:E->E/W is the quotient map and J is a Boolean function on d bits. Order matters for J but not d. No exchange of quantifiers. Precisely s nonzero-column quotient steps halve table length; all other steps cost only bookkeeping. Because A full row rank, P A_U spans the quotient.

An explicit implementation tabulates F on 2^r states. For a nonzero a choose a pivot coordinate; each coset has unique representative with pivot zero, and its two old entries are e,e+a. Project all live columns by clearing the pivot using a then deleting it. Process prefix right-to-left. At each nonzero step table length halves, hence total table entries processed in all such steps O(2^r). Evaluation, indexing, coefficients, table permutations and acquisition are fully charged. On bounded-word bit RAM, or on multitape via sorting tagged records and merging, a conservative simultaneous profile is T<=poly(N) 2^r, S<=poly(N)+poly(N) 2^r, CM_work<=(T+1)S, CM_phys<=(T+1)(N+S). No assumption that final-table size controls construction cost. Bit indices have length O(r+log N); no unit-cost exponential integers. Sorting or scanning implementation adds polynomial factors in N (log of table size is O(N)). A conservative ordinary circuit simulation for fixed polynomial clock runs is soft-O(T^2) gates by explicit tableau; this is distinct from the final evaluator circuit below. The space bound includes input-derived matrices, tables, scratch and optional output; a streaming alternative needs separate proof.

## 3. Final response circuit and Kannan obstruction
The final response has an ordinary circuit of size O(n d+2^d+1): compute d linear forms, then implement J by a binary multiplexer tree. This is an EXISTENCE/nonuniform output representation bound, not a bound on finding its truth table. If d=0 the quantified answer is constant in the free variables, not necessarily cheap to determine. If r=O(log N) the charged algorithm is polynomial (fixed coefficient in the O bound). If d=O(log N) but r is large, the algorithm can still be exponential.

Kannan (1982) gives for every fixed integer h a language L_h in Sigma_2^P intersect Pi_2^P without O(n^h) circuits. For fixed h>1 any fixed-prefix ordinary circuit representation C_{h,n} of its indispensable free-input response must violate d<=h log_2 n+O(1) eventually-always: more precisely, for every fixed constant c there are infinitely many n with d>h log_2 n+c, otherwise the evaluator upper bound O(n d+2^d+1)=O(n^h) contradicts Kannan. Thus the rank of the uneliminated quotient cannot be uniformly small. Since r<=2g+1, necessarily 2g+1-s>h log_2 n+c on such lengths. This is a restricted representation obstruction; not a general gate or SAT runtime lower bound. h is independent of prefix depth k. Proposed registry RLB-GTC-RESIDUAL-TRANSLATION-RANK, scope: fixed length family of label-preserving quantified ordinary Boolean circuit representations, n free inputs, v explicit input count, N source length, h fixed, infinitely many n. Pending coordinator registration in shared registry; no shared or peer files overwritten per role-only directive.

A candidate recurrence c(2h)<=c(h)+A for d_h(n)<=c(h)log_2 n+O_h(1) would imply c(h)=O(log h) along powers of two and contradict Kannan eventually. It would prove a nonuniform circuit contradiction even if table acquisition were expensive; it would NOT supply the charged b(h) time/space recurrence without an additional acquisition bound. No recurrence proved.

## 4. Semantic strengthening: period subspace
For arbitrary ordinary Boolean C let P_C={a in GF(2)^v: C(x+a)=C(x) for all x}. This is a subspace. C factors through the canonical quotient by P_C, with r_sem=v-dim P_C. Adding all quantified directions U_Z (vectors supported on quantified coordinates) gives d_sem=v-dim(P_C+U_Z)=n-dim(proj_U P_C). In particular, every free-coordinate projection of a source period is a period of the quantified response, independently of alternation order. Direct proof also follows by translating the whole game tree by the corresponding quantified coordinates, which bijectively relabels each binary move without changing dependencies. This is a stronger structural certificate than any particular syntactic A, but is still only sufficient; quantification can create more symmetries.

## 5. MARKED contradiction assumption P=NP; one arbitrary fixed solver p
Fix an ordinary deterministic multitape SAT solver time O(M^p), p>=1 fixed before h,k. For an explicit proposed period a, the ordinary XOR miter C(x) XOR C(x+a) is satisfiable iff a is not a period. Its encoded size is soft-O(N); building and checking it is charged. Can acquire the full period basis using the same fixed solver: for current span B, ask if there exists a outside B that extends a specified prefix and whose miter is UNSAT. Guess a, check membership/prefix by Gaussian elimination, execute the same deterministic SAT solver on the miter. A conservative nondeterministic time bound R=soft-O(N^(3p)) includes all failures and parsing. Encode this bounded multitape computation by an explicit ordinary tableau of size soft-O(R^2), then run the same fixed SAT solver. At most O(v^2+1) prefix-extension decisions acquire the whole basis; stop when no new period. Thus a deliberately conservative deterministic bound T=soft-O(N^(2+6p^2)), S=O(T), CM_phys<=(T+1)(N+S), gates soft-O(T^2) via explicit simulation. This bound does NOT cover the subsequent 2^r_sem table cost. Source is ordinary C, not free oracle access; no FP=#P or counting needed. A failed admission is charged.

P=NP supplies recognition/acquisition of a semantic quotient, but does not force it to have small rank. Explicit C=AND of v variables has only zero period (unique accepting point) and O(v) gates; even under P=NP its semantic r is v. A QBF with no free inputs has d=0 regardless of r or complexity; hence final rank alone cannot supply an all-input resource guarantee. For arbitrary label F(u), C(u,z)=F(u) AND AND_j z_j with all z existential preserves F, so adding eliminable directions need not decrease free label complexity. No free output labels.

## 6. CLOCK and proof barrier audit
Delta extracts symbolic affine parts and basis; Sigma searches periods when allowed under marked assumption; Theta executes right-to-left quotient replay; Pi checks exact period miter and semantic preservation; G emits free-coordinate response and ledger. CLOCK charges N, every rejected candidate, prefix search, bit width, routing, table acquisition, decoding, time/peak/CM/gates on same run. Each kernel shares only checked basis/period certificates, not uncharged oracle answers.

Ordinary AND has two operands, XOR/NOT preserve affine symbolic structure. This yields the 2g+1 input-rank bound. One arbitrary unbounded-arity oracle gate on v bits can instead implement AND of all v bits, with full period rank v, even when counted as one nonlinear gate. Thus gate-count rank extraction fails if arbitrary oracle gates are treated as ordinary AND gates. The semantic quotient identity itself is representation-independent, so this is not a full nonrelativization theorem. Low-degree extension access does not automatically give an ordinary small gate decomposition or low rank; no algebrization bypass established. High rank is not a property useful against arbitrary small ordinary circuits (AND counterexample), so no natural-proofs bypass. No ETH/SETH, FP=#P, oracle equivalence or restricted-to-unrestricted transfer.

FLMV (2005): for c<golden ratio some d>0 excludes deterministic random-access SAT time N^c and space N^d; DvM (2006): fixed k>1, c<k some d>0 excludes bounded-error full QSAT_k in stated model. Manuscript deterministic crossing tau+(k-1)sigma<k requires compatible model and simultaneous all-input caps. Here rank may be linear, and the materialized table and conditional acquisition do not establish such caps. Actual unrestricted forbidden-region entry: NONE. Restricted Kannan representation obstruction established. First OPEN: derive from the fixed SAT machine a source-specific translation/nonlinear quotient of compulsory Kannan labels with residual rank O(log h log n) (or some other subcritical charged evaluator), AND if using the resource lane, bound actual acquisition/verification and simultaneous space. The elementary quotient alone cannot force that premise.

## 7. Executed checks
Python checker: 16,384 exhaustive two-free/two-quantifier games over two-dimensional state spaces (all 16 functions, all 4^4 column tuples, all 4 prefix patterns), 65,536 free-input comparisons against direct nested evaluation, and 2,000 seeded random ordinary circuits with 70,734 gate-extraction evaluation comparisons. Zero assertions failed. Rank dimension checked independently. These are identity tests, not SAT performance. Reproducible exhaustive core:
```python
from itertools import product
def rank(cols):
    b={}
    for c in cols:
        while c:
            p=c.bit_length()-1
            if p in b: c^=b[p]
            else: b[p]=c; break
    return len(b)
def lin(cols,x):
    y=0
    for j,c in enumerate(cols):
        if x>>j&1: y^=c
    return y
def brute(t,c,q,i,x):
    if i==len(q): return t[x]
    a=brute(t,c,q,i+1,x); b=brute(t,c,q,i+1,x^c[i])
    return (a|b) if q[i] else (a&b)
def contract(t,c,q):
    c=list(c)
    for ex in reversed(q):
        a=c.pop()
        if not a: continue
        j=a.bit_length()-1; low=(1<<j)-1
        def drop(x): return (x&low)|((x>>(j+1))<<j)
        def lift(x): return (x&low)|((x>>j)<<(j+1))
        def proj(x): return drop(x^a if (x>>j)&1 else x)
        op=(lambda x,y:x|y) if ex else (lambda x,y:x&y)
        t=[op(t[lift(i)],t[lift(i)^a]) for i in range(len(t)//2)]
        c=[proj(x) for x in c]
    return t,c
games=checks=0
for mask in range(16):
    t=[mask>>i&1 for i in range(4)]
    for c in product(range(4),repeat=4):
        for q in product(range(2),repeat=2):
            out,cols=contract(t,c,q)
            assert len(out)==1<<(2-rank(c[2:]))
            games+=1
            for x in range(4):
                assert out[lin(cols,x)]==brute(t,c[2:],q,0,lin(c[:2],x))
                checks+=1
print(games,checks) # 16384 65536
```

References: Kannan https://hdl.handle.net/1721.1/149016 ; Calik/Turan/Peralta https://doi.org/10.1007/s12095-020-00445-z ; FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.1137/050642228 ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ ; Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/ . No public proof release.