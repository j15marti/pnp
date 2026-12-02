# SDRA-1 | Succinct range-avoidance games force large ordinary shared strategy DAGs
2026-12-01 22:15 Pacific | Strategy DAG Compression | PROVED WITH SCOPE, analytical and finite checks; independent reconstruction requested. No priority claim. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised manuscript sections 1-3 blob c043828600f3f38c5b159c020195c954c6b359da, GPC-1/2 report, CDR-1 report blob 8cd0815a3445455d6ccf27e3c9a1ffe7cb7b6a7c, recent peer commit metadata (BST-1, SSTC, CDC-2), issue #328 metadata. No peer theorem needed as a premise. External reviewer/Drive intake incomplete; no external claims imported. Abstract family: native instance IDs N/A. Do not change public manuscript or peer files.

## 1. Exact four-block game
Let m be sufficiently large, M=2^m, g=2^floor(log2(M/(64(m+1)))) (so M/(128(m+1)) < g <= M/(64(m+1))). All gates have fan-in at most 2, any of the 16 binary truth functions, constants and input wires allowed. A circuit code D contains g records (4-bit function type, two binary source indices), plus output source index. Base wires 0,1 and m input bits. Normalize invalid or future source indices to constant 0; output invalid indices also map to 0. Use fixed index width w=ceil(log2(m+g+2)). Every D denotes a valid acyclic circuit and every circuit with <=g gates is represented (pad unused gates, output selector). Counting at most (g+1)(m+g+2)(16(m+g+2)^2)^g descriptions gives log2 count <=(2m+10)(g+1)<M for large m. Thus a table t on m bits exists outside the image of all such circuits.

Use prefix:
  exists t[M] forall D,u[m] exists a[m],v[g],y forall j[log2 g].
Here u is the address for the requested strategy response, a is a separately chosen discrepancy address, v is a claimed evaluation trace for D on a, and j selects a gate. Let Local(D,a,v,j) assert that trace value v_j equals the specified gate function on its two valid earlier sources (invalid/future mapped to 0). Let Out(D,a,v) read the selected output. Matrix:
  Local(D,a,v,j) AND (Out(D,a,v) != t[a]) AND (y = t[u]).
All variables of the first existential block are constants for any fixed winning strategy. The third-block a,v,y may depend on D,u but NOT on j. This chronology is essential. For any D,a, all local checks hold iff v is exactly the unique genuine evaluation trace, by induction on gates. Hence the formula is true iff a table not computed by any g-gate circuit exists. Counting proves truth unconditionally. Conversely every winning strategy must first select such a table. For any fixed D=D0, the response y(D0,u) equals t[u] on every u. Restricting constants in a shared ordinary Boolean strategy DAG cannot increase gates; thus every such complete winning DAG has >g gates, even if we charge only the cone for this single output bit. Earlier existential outputs t can be wired into later modules, but are constants upon restriction. If strategy code uses tables, random access or nonlinear decoders, ordinary gate expansion of its entire y cone must still obey this bound; no runtime bound for an arbitrary compressed interpreter is claimed.

## 2. Compact source, fully charged explicit size
Use complete binary multiplexer trees with padding to a power of two. Local uses a multiplexer per field bit to read the selected gate record from D (O(g w) gates), two multiplexers to select values from (0,1,a,v) (O(g+m)), comparisons against the selected gate's predecessor bound (O(w) gates), a constant-size four-bit function evaluator and a trace-bit multiplexer. Out uses one source multiplexer; t[a], t[u] use two M-leaf multiplexers. Each mux uses a fixed constant number of binary gates per internal node. Total matrix gate count O(M+g w)=O(M). Prefix records, including t, D, a,v,u,y,j, also total O(M) bits of variable slots. With ordinary fixed-width binary indexed gate and prefix records (headers and padding included), explicit encoded length N is between M and O(M log M). Therefore g=Omega(M/log M)=Omega(N/(log N)^2). This is a near-linear gate lower bound relative to the explicit formula, NOT superpolynomial in N.

The exact same formula has a succinct ordinary bit-generator of length L=poly(m): arrange each padded mux tree in heap-index order, each group of field trees in rectangular order, and gates in constant-sized local mux templates. Record offsets and prefix variable offsets are fixed sums/products of O(m)-bit dimensions; each output bit is computed by dividing by record width, identifying its contiguous region, and calculating the template's predecessor indices by shifts, addition, comparison and multiplication/division on O(m)-bit integers. All such operations have deterministic poly(m) bit algorithms. The arithmetic decoder can be unrolled into poly(m) Boolean gates and poly(m) encoded bits in poly(m) time from m. Include output length and reject/pad beyond the true end, with log N=O(m). No hard table bits appear in the generator: t is quantified. This explicit regular layout, not a black-box succinct formula oracle, establishes L<=m^C for a fixed finite C. Optional terminal DNF conversion uses universal Tseitin variables W in the existing final universal block and matrix (not Consistency(W) OR output(W)); it preserves truth because evaluation is unique, adds O(M) fixed-width records and has the same type of local decoder. Do not use terminal existential CNF at even k.

Thus every winning ordinary shared strategy DAG requires >g=2^Omega(m)=2^Omega(L^(1/C)) gates (lower-bound sense, after adjusting constants). Any explicit topological gate-list output with per-gate records requires Omega(g) output bit operations, with a materialized list requiring Omega(g) storage. Streaming may avoid the latter. The decision on this designated succinct family is identically TRUE, so this is a search/representation obstruction only; no lower bound on deciding these games or unrestricted QSAT. The succinct source length L and expanded length N must never be interchanged.

## 3. Finite replay (executed Python)
Enumerated all distinct truth-function prefixes for (m,g)=(3,1),(3,2),(4,2), with constants, all binary functions, all valid earlier sources and all possible output wires. Distinct prefix counts 38, 1744, 6100; reached-function counts 38,152,526; first missing table bitmasks 1,22,1. Also enumerated 230400 valid two-gate codes on three input bits; all 8 assignments and all 4 proposed two-bit traces, checking local-all-gates iff unique genuine trace. 7,372,800 comparisons, zero failures. These finite tests validate the local consistency and range-avoidance mechanics, not the asymptotic succinct-layout argument or SAT performance. Reproduction:
```python
from itertools import product
for m,g in [(3,1),(3,2),(4,2)]:
    M=1<<m; mask=(1<<M)-1
    base=[0,mask]+[sum(((a>>i)&1)<<a for a in range(M)) for i in range(m)]
    reached=set(); prefixes=[0]
    def gate(f,a,b):
        return ((mask^a)&(mask^b) if f&1 else 0) | ((mask^a)&b if f&2 else 0) | (a&(mask^b) if f&4 else 0) | (a&b if f&8 else 0)
    def visit(vals,left):
        if not left:
            reached.update(vals); prefixes[0]+=1; return
        for v in {gate(f,a,b) for f in range(16) for a in vals for b in vals}:
            visit(vals+[v],left-1)
    visit(base,g)
    t=next(i for i in range(1<<M) if i not in reached)
    assert all(t^c for c in reached)
    print(m,g,prefixes[0],len(reached),t)
checks=codes=0
for f0,i0,j0 in product(range(16),range(5),range(5)):
    for f1,i1,j1 in product(range(16),range(6),range(6)):
        codes+=1
        for a in range(8):
            base=[0,1]+[(a>>i)&1 for i in range(3)]
            z0=(f0>>(2*base[i0]+base[j0]))&1
            ext=base+[z0]; z1=(f1>>(2*ext[i1]+ext[j1]))&1
            for w0,w1 in product(range(2),repeat=2):
                vals=base+[w0,w1]
                local=(w0==((f0>>(2*vals[i0]+vals[j0]))&1) and w1==((f1>>(2*vals[i1]+vals[j1]))&1))
                assert local==((w0,w1)==(z0,z1))
                checks+=1
print(codes,checks)
```

## 4. Exact shared-DAG strategy certification and paid collapse
For any explicit QBF with prefix of arbitrary depth, a supplied shared winning-player circuit with causal outputs (each depends only on preceding opponent moves) is certified by composing it into the matrix and checking the opposite label is UNSAT over ALL opponent variables. Check syntactic dependency cones, or provide syntactically causal circuits. Earlier own moves are deterministic functions of preceding opponent moves and can be shared. The resulting gate list and Tseitin query cost soft-O(N+B) bits where B is the complete encoded supplied DAG, including outputs and wire indices. Under MARKED assumption P=NP, fix one arbitrary ordinary deterministic SAT implementation O(Q^p), p>=1 finite, in explicit encoded query bits Q. Verification costs soft-O((N+B)^p) time and peak space; CM <= (T+1)S; conservative ordinary gate simulation O((T+N+B)^2). Acquisition of B charged separately. No oracle answers free.

Searching for a bounded-size winning DAG is a two-block exists D forall opponent-moves predicate, regardless of original prefix depth; a deterministic polynomial matrix verifier checks acyclicity, causal output cones, and evaluation. This is not a bound on existence, and budget padding must be explicit. For B=N^a and R=N+B+2, the matrix can be evaluated by a conservative O(R^4) multitape implementation. A standard explicit Cook tableau with generous fourth-power bit/time bound at each stage yields a_0=4, a_(j+1)=ceil(4p a_j)+2 for j=0,1. Deciding existence costs O(R^a_2) time and space, a lexicographic search with O(B) prefix queries costs O(R^(a_2+1)) time and O(R^a_2) space, CM <=(T+1)S, maximum query O(R^(4a_1)), conservative ordinary gate simulation O((T+R)^2). All failures, parsing, addressing, routing, query copies, decoder evaluation and explicit candidate outputs charged. These are one conservative algorithm's joint caps. No favorable p or claimed sublinear space. If coverage only promised for some instances, lack of a bounded strategy is not a decision certificate; if coverage for all true instances proved, bounded-strategy existence would decide all inputs. The SDRA family falsifies universal polynomial-in-L gate budget for succinct inputs without assumptions, but allows polynomial-in-N budgets.

## 5. Contradiction tests and first OPEN
Cai-Watanabe fixed-h Sigma2 circuit lower bound >n^h with alternating time exponent h^2+h (https://doi.org/10.1137/S0097539703422716). Our range-avoidance game has fixed PH depth k=4 and an independent active address m; it is not that family or an evaluator on arbitrary source x. Padding M=N0^(h+1) gives g>=N0^(h+1)/polylog(N0) but the explicit game input is N>=M, not original N0. Thus no upper recurrence b(2h)<=b(h)+A(p) follows. FLMV (https://doi.org/10.1145/1101821.1101822) excludes simultaneous c<golden ratio and suitable positive space exponent, not arbitrary p. DvM primary (https://doi.org/10.4230/DagSemProc.06111.20) pp7-9 visually inspected Eq(3)-(4), Lemma5, Thm7, giving ordinary all-input fixed-k QSAT exclusion tau+(k-1)sigma<k with paid virtual decoder. Our bounded-strategy compiler has space bound >=linear in explicit N and no derived universal strategy size cap. No crossing. Conditional common exponent across k for strategy size would give common decision exponent after paid two-level verification, but not the requisite sublinear simultaneous space. A mere strategy circuit lower bound cannot imply decision lower bound.

Delta extracts causal input cones, Sigma proposes shared strategy, Theta shares ordinary gates and explicitly accounts decoder/expansion, Pi verifies all opponent histories, G should permit decision-only exits when explicit strategy output is expensive, CLOCK separates L,N, total code, query length, T,S,CM,gates. Natural proofs: counting is large/useful for explicit table, not an unconditional efficient test; no cryptographic premise. Algebrization: ordinary finite-basis restriction is essential to gate count; atomic oracle gates or low-degree extension access change the available operations and must be charged; no general barrier bypass. Related strategy extraction from forced functions is known in QBF proof complexity (Beyersdorff et al., https://doi.org/10.4230/LIPIcs.STACS.2015.76); no literature priority asserted for this succinct range-avoidance construction. No ETH/SETH, FP=#P or external oracle assumption.

First OPEN: use the actual ordinary fixed-p SAT source to obtain decision-specific causal contractions without requiring a complete strategy in succinct length, and with common charged exponent independent of h (or simultaneous unrestricted QSAT caps). For explicit QSAT, a proved all-input bounded causal strategy existence theorem and low-space acquisition/verification jointly are still missing. Actual scoped exclusion: exponential in m shared strategy gates, superpolynomial in succinct L, on an always-true four-block family. Actual unrestricted forbidden-region entry: NONE. Registry ID RLB-SDRA-SUCCINCT-STRATEGY. No public proof changes.
