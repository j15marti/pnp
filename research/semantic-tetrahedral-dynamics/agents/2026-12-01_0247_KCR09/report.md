# KCR09: Complete singleton native boundary caps and charged small-cut recursion
2026-12-01 Pacific. PROVED WITH SCOPE / COMPUTATIONAL / OPEN. P versus NP OPEN. No ETH/SETH, no assumed exponent.

## Intake
Read AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised pvsnp alternation manuscript sections on model, deterministic exclusion and hybrid checkpoint contract; recent peer commits MSC09 e87284bd0c3bf83d0f94b0c66bce8d08547ce962 (affine-to-bijunctive guard discovery), MPT/MQFIX 7b1fbaba356725ab2393656a50ae7a4e23297c31 (mixed profiles and retained parent memory), DPT10 10133522a6c8ae761278d7ee0ef73e7e8c33b29f (branch-free affine graph splitting). Read their report diffs, not full independent replays. External branch/Drive intake incomplete. Native NP-completeness source Moore-Robson https://arxiv.org/abs/math/0003039; hierarchy source Diehl-van Melkebeek https://doi.org/10.1137/050642228. No literature priority claim.

## A. Exact singleton cap catalogue
Represent native source as simple planar cubic bipartite graph, V vertices enforce equality of incident bits and C vertices exact-one. A port is a dangling incidence at an internal vertex. An open region signature is the set of boundary bit words admitting internal assignments. For a bond (deleting the cut yields exactly two connected components), both boundaries are cofacial: contract the opposite connected side to a vertex in a plane embedding. If a region has u V-ports and v C-ports, u-v=3(|V|-|C|) and sum(C-port bits)-sum(V-port bits)=|C| mod 3. Thus two ports have opposite kinds and at most two candidate words, three ports have one kind and at most three words. Repeated boundary endpoints are permitted; equality is checked in the region.

**Theorem.** Every word on a two-port interface of kinds V,C or on a three-port interface all of kind V or all of kind C has a fixed finite, connected, planar, native-interior singleton-signature cap of the matching kind(s). Caps have at most 18 vertices (two ports) or 69 vertices (three ports). The cap can have multiple extensions; this is an exact support result, not a parsimonious claim. All cap ports have distinct endpoints, and arbitrary order matching at up to three ports can be obtained by rotation/reflection of the cap disk.

Explicit reproducible construction:
* P_n has clauses ((i-1) mod n,i,(i+1) mod n), i=0,...,n-1. G9 clauses in zero-based order: [(0,1,3),(1,3,4),(2,6,8),(0,3,5),(0,1,4),(4,5,7),(2,6,7),(6,7,8),(2,5,8)].
* E(F,c,v) deletes one incidence between variable v and clause c; ports ordered (V,C). Singleton pin words as integers with first port least significant: 00 from E(G9,0,0); 11 from E(G9,0,1); integer 2 from E(P4,0,3); integer 1 from E(P8,0,7). Verify by checking all assignments of the original variables against remaining clause incidences with the designated incoming bit at the opened clause and outgoing bit fixed at the opened variable. Sizes 18,18,8,16 respectively.
* D(F,kind,i) deletes original vertex i of specified kind; order ports by original neighbor ID. Remaining internal clauses sum incident internal bits plus assigned C-port bits to one; V-port bits must equal their endpoint value. Base signatures (integer word sets), acquired and checked by exact Boolean solving: D(P4,C,0)={0}; D(P6,C,0)={1,2,4}; D(P8,C,0)={6}; D(G9,V,0)={0}; D(P4,V,0)={1,2,4}; D(P8,V,0)={3,5}; D(G9,V,1)={7}. Each base contains the stated Hamming weight (verify by the short exhaustive checker in section E; exact member labels depend on sorted ports).
* For V-port word 111, start D(P4,C,0). Replace each of its three remaining clauses with a disjoint copy of D(G9,V,1) (three C-ports, signature {7}); connect each copy's ports to the removed clause's three original variable neighbors. Every remaining original variable has an incident replacement enforcing bit 1. Hence each exposed variable bit is 1, and all replacements have extensions. The result has 55 vertices and signature {7}. Graph is planar by replacement into each original clause disk.
* For any desired three-port word, select a base with same kind and Hamming weight, permute port order to align one feasible word, and if necessary insert an equality-pin E(G9,0,b) for each port, choosing b=0 or 1. Connect the base port to the opposite-kind pin port and leave the matching-kind pin port exposed. This restricts to precisely the chosen word. Largest base needing three pins has 15 vertices, each pin has 18 vertices, hence 69. All replacements preserve connectedness, cubic degrees after ports are closed, bipartiteness, simplicity and planarity. All base graphs are finite and directly checkable.

## B. Native recursive reduction (unconditional local theorem)
Given a two- or three-edge bond, enumerate the charge-compatible words of one side. For each word w and each side independently, attach the opposite-kind singleton cap for w along the bond. Denote resulting closed native instances by F_{1,w},F_{2,w}. They have at most |R_i|+69 total vertices, retain original IDs by a charged mapping, and have exact Boolean feasibility equivalence:
    SAT(F) iff OR_w ( SAT(F_{1,w}) AND SAT(F_{2,w}) ).
Each direction follows from restriction/gluing of the original variable assignments with common port bits. A child witness, stripped of cap variables, is a valid regional witness. Reconstruct both and check every original clause. No promise of uniqueness. If counting is required, let c_{i,w}>0 be the constant cap extension count for word w. Then #F=sum_w (#F_{1,w}/c_{1,w})(#F_{2,w}/c_{2,w}); this uses counting queries, NOT decision queries. Each count has O(n) bits.

Acquire cuts by enumerating at most O(n^3) subsets of up to three edges and checking components, degree and embedding; no supplied decomposition. Explicit construction, writing, relabeling, input-length checking, failure and certificate verification polynomial in original encoded N. At most six native decision child calls, not merely a reduction to external interface CSP. For canonical indexed encodings N=Theta(n log n), a constant-fraction balanced bond (both sides at most (1-delta) of vertices, delta fixed positive) makes each capped child's actual encoded length M <= gamma N for fixed gamma<1 and all sufficiently large N. For irregular encodings enforce the actual length inequality, never replace N with vertex count in an exponent test.
If every reachable sufficiently large unresolved child has such a cut or a polynomially acquired terminal, then choose d larger than local overhead exponent and log(6)/log(1/gamma); sum_i M_i^d <= 6 gamma^d N^d < N^d and hereditary recursion closes in deterministic polynomial time. Actual node traversal can be serial and depth-first, all queries, failed calls, parent maps, verification, reconstruction, and external writable storage charged. Each frame retains polynomial-size state; log depth gives polynomial peak space; CM <= T*S, probes <= T and transferred bits <= T times word width in a serialized bounded-word implementation. No physical RAM, CM, or probe measurements claimed. Exact counting/witness reconstruction may use different local costs; the decision theorem does not presume free counting.

**OPEN** universal hereditary coverage. Even ordinary even-cycle prism graphs have no nontrivial <=3-edge bond: each partially selected layer cycle contributes at least two cut edges; if both partial then >=4, if exactly one partial the rung count forces at most one selected (or excluded) vertex for cut<=3; if neither partial, separating layers cuts >=4 rungs. This is a structural obstruction, not an unrestricted computational bound. These prisms have a cheap affine escape. In the other portfolio tracks, apply MSC09 guard, DPT10 splitting, spectral or protected-exchange terminals to atoms, rather than insisting on small cuts alone. No proof of every atom's tractability.

## C. Executed audit
Python 3/NetworkX; deterministic source-only two-cut acquisition by remove each edge, identify bridges, enumerate distinct pairs and choose largest smaller component. Native distributed KCR07 gate/backbone generator, no module labels used for cuts. Twelve native controls (m=2,3,4,5,6,8, both polarities). Checked complete counts against both unit-propagating Boolean search and independent uncovered-clause exact-cover enumeration. Reconstructed actual cap-child witnesses against original source. All 20 singleton cap signatures checked, 64 complementary three-port cap-pair closures (all 8 matching SAT, all 56 mismatching UNSAT), eight actual three-cut reductions (four SAT, four UNSAT). 0 discrepancies. Original compact JSON sorted variable indices, original clause order, no padding; n,N,max-child-N, SAT count, UNSAT count:
66,5728,4936,3,0
84,7312,4936,7,0
102,8952,5464,15,0
120,10968,6520,31,0
138,12984,7048,63,0
174,17016,8632,255,0
At n=174, four child lengths 8104,8632,8104,8632 bits, cubic aggregate ratio 0.47714176665. Source-only cut enumeration used 522 edge probes (graph removal iterations, NOT elementary RAM probes), seven distinct candidate cuts. Independent exact-cover search nodes 2788 SAT and 32 UNSAT. At n=66 the cubic ratio 1.4086 fails; no silent recursion claim. This is a finite single-level audit, not a measured runtime speedup or universal recursion proof. Local executed audit.py SHA256 8b775705bb97802c81dd528c24da7f8bd23f83b06997caed1041f56fd49f91c4, results.json SHA256 e76c344f7406799c3570cb77b97df658d71f571f3cd2ebc554f0d9e4c88596ec. Full files delivered in run output; this log gives complete finite cap recipes and source construction. Gate/backbone pinned KCR07 audit source prior log.

## D. Separate causal full-QSAT lane
If all original cut variables are assigned in an outer prefix, then for every fixed outer history the suffix splits into independent regional conjunctions. Arbitrarily interleaved suffix moves can be evaluated separately with each region's restricted original prefix, by induction using Q_x(A(x) AND B)=Q_x A(x) AND B when x absent from B. A singleton cap's extra variables may be existentially quantified after all remaining original moves, because its boundary word is fixed and its feasibility constant. Original boundary variable occurrences must be pinned to their fixed history, not freely quantified; all added moves and potential additional blocks charged. Not a general separator-QSAT theorem.

Concrete causal falsifier to unrestricted existential region replacement: native P6 has solutions x_i periodic with period 3, exactly one selected in each period. Projection to x0,x3 is equality, with hidden variables existential at the end. Thus exists x0 forall x3 exists others P6 is false, while forall x3 exists x0 exists others P6 is true. Exact finite comparison executed. Eliminating x0 by ordinary existential projection across the later universal move changes the false game to true. This is not a complexity lower bound.

Even if a full-QSAT adaptation were available, explicitly retaining a constant-fraction child of length Theta(N) costs linear writable storage; that route cannot meet sigma<1 without a charged virtual decoder or genuinely sublinear encoding. The original manuscript requires tau_k+(k-1)sigma_k<k for fixed k in matched local-reduction model; none of our native cap bounds supplies that implication from P=NP, arbitrary fixed exponent p. MPT/MQFIX retained-parent accounting must apply to every child. No full-QSAT hierarchy crossing proved.

## E. Reproduce finite base masks
Python 3, no external solver needed for this finite base verification (networkx optional for planarity).
```python
from itertools import product
def P(n): return [((i-1)%n,i,(i+1)%n) for i in range(n)]
G9=[(0,1,3),(1,3,4),(2,6,8),(0,3,5),(0,1,4),(4,5,7),(2,6,7),(6,7,8),(2,5,8)]
def vertex_sig(F,kind,i):
    n=len(F)
    ports=sorted(c for c,row in enumerate(F) if i in row) if kind=='V' else sorted(F[i])
    out=set()
    for x in product((0,1),repeat=n):
        if kind=='V':
            if x[i]: continue
            s=[sum(x[v] for v in row) for row in F]
            if any(s[c]!=1 for c in range(n) if c not in ports) or any(s[c]>1 for c in ports): continue
            out.add(sum((1-s[c])<<j for j,c in enumerate(ports)))
        else:
            if any(sum(x[v] for v in row)!=1 for c,row in enumerate(F) if c!=i): continue
            out.add(sum(x[v]<<j for j,v in enumerate(ports)))
    return out
def edge_sig(F,c,v):
    out=set()
    for x in product((0,1),repeat=len(F)):
        for b in (0,1):
            if all(sum(x[w] for w in row if not (j==c and w==v))+(b if j==c else 0)==1 for j,row in enumerate(F)):
                out.add(x[v]+2*b)
    return out
for F,c,v,w in [(G9,0,0,0),(G9,0,1,3),(P(4),0,3,2),(P(8),0,7,1)]:
    assert edge_sig(F,c,v)=={w}
for F,k,i,h in [(P(4),'C',0,0),(P(6),'C',0,1),(P(8),'C',0,2),(G9,'V',0,0),(P(4),'V',0,1),(P(8),'V',0,2),(G9,'V',1,3)]:
    S=vertex_sig(F,k,i); assert S and all(w.bit_count()==h for w in S)
    print(k,len(F),i,S)
```
Use exact member sets from the printed output if labels differ due to ordering. The theorem uses only weight and nonemptiness, followed by a port permutation and equality pins.

Next: replace 4-edge and larger interfaces with bounded-charge factored relations; characterize the irreducible atoms; look for solver-dependent virtual QSAT adapters, not free materialization. No resolution claim.