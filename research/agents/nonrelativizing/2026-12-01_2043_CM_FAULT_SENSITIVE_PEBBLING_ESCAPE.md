# FSP-1 | Fault-sensitive pebbling escape and semantic communication quotient
2026-12-01 20:43 Pacific | Cumulative Memory Transfer | PROVED WITH SCOPE / FALSIFIER; independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised pvsnp alternation-squeeze manuscript sections 2-4; K4-SED-1 blob 39d852227880a492b401db59e385a55cbe3d; SCS-1 blob b12c168404c88f849edac391bee657546abf0e8b; latest commit metadata. No external reviewer/Drive intake completed. No native SAT instance/adapter; explicit ordinary Boolean DAG counterexample.

## 1. Unconditional exact construction
Let D=(V,E) be ANY n-vertex DAG of bounded indegree d, topologically numbered. Introduce independent input bits x_v. At each original vertex compute y_v=x_v XOR (XOR over parents u of y_u). Let c_v=1 XOR (outdegree_D(v) mod 2), and output F=XOR over v with c_v=1 of y_v. Implement the final XOR by a binary tree. Use bounded fan-in d+1 XOR as an allowed finite gate basis for fixed d (or expand into binary XOR, without claiming literal subgraph preservation for the expanded graph).
Then
  XOR_v x_v = XOR_v y_v XOR XOR_(u,v in E) y_u = XOR_v c_v y_v = F.
Moreover (i) x->y is a triangular linear bijection, inverse x_v=y_v XOR XOR_parents y_u; for uniform x all n original gate values are mutually independent uniform bits; (ii) every original edge is essential as a local gate argument; (iii) every original node is an ancestor of the output since every original sink has c_v=1; (iv) flipping the output of any one original gate, with all downstream values recomputed, toggles F, since this fault is identical to changing only x_v. This is not dead-code insertion; even every original gate has exact unit fault sensitivity on every input. This does NOT imply each individual edge has global fault sensitivity.

For the fixed syntactic circuit graph (with original vertex gates atomic) a legal parallel black pebbling of its final output projects by intersection with V to a legal pebbling visiting all original sinks. All parents of each newly pebbled original node were present in the preceding round, and every ancestor of the final output must have been pebbled. Thus cc(circuit graph)>=cc(D) in the parallel black pebbling model (and similarly for sequential schedules under compatible move rules). No lower bound on the optimized function follows. Alwen, Blocki, Pietrzak, Sustained Space Complexity (https://arxiv.org/abs/1705.05313) construct constant-indegree DAGs requiring Omega(n/log n) pebbles for Omega(n) parallel rounds, hence cc(D)=Omega(n^2/log n) as a lower bound. Their random-oracle function theorem is NOT imported. The construction above applied to their graphs has n input bits and O(n) bounded-fan-in gates and encoded length N=O(n log n) with standard explicit indices.

In contrast, evaluate parity directly by a sequential scan of the n input bits: T=O(n) bit operations, S=O(1) control bits on fixed input tape or O(log n) including address/count; CM=O(n log n) conservatively; ordinary gate count O(n), no graph pebbles. If the graph descriptor is supplied as part of the original input N, use the promised construction and input encoding with an explicit ordered data section; parsing/reading the descriptor costs O~(N) time and O(log N) workspace, and no free advice. If arbitrary untrusted circuits rather than this promise are supplied, do not claim this parity shortcut applies without verifying the promise. Uniform constructor from explicit D can use O~(N) time/space on bit-charged RAM to count outgoing parity and emit gate records; even if preprocessing is charged separately, a fixed canonical encoding of this promised family allows the evaluator to ignore the descriptor except parsing. CM with physical input residency includes N*T, so the near-linear gap concerns writable CM, not physical residency CM.

For four kernels owning disjoint subsets of input bits, each streams its local parity, communicates a single parity bit to CLOCK/G; aggregate payload <=4 bits (constant routing, O(log N) framing if required). Total input scans/bit work charged, no mandatory original edge messages. Thus even independent labels, local edge sensitivity, all nodes live, and every original node globally fault-sensitive do not transfer syntactic pebbling or edge communication bounds to general semantic evaluation.

## 2. Exact semantic cut quotient (scope: one-way, no reread)
For a deterministic two-party computation of vector F(a,b), Alice owns a, Bob owns b and must output F. Define a~a' iff F(a,b)=F(a',b) for every b. If Alice sends a fixed-length message with no subsequent access to a, exact communication is ceil(log2(number of equivalence classes)). Different residual functions must have different messages; class index attains the bound (not necessarily efficiently computable). For affine F(a,b)=A a XOR B b XOR c over GF(2), equivalence is exactly A(a XOR a')=0, so cost is rank(A) bits. A row-space basis supplies rank(A) independent linear functionals and linear reconstruction; Gaussian elimination on explicit matrices is polynomial but all discovery/storage must be paid. For the parity construction rank(A)=1 for any nonempty sender subset, while all original y_v can be independent. Raw boundary entropy is not semantic residual rank. General nonlinear functions require actual residual-equivalence analysis; arbitrary interactive protocols or rereading original data are not covered by this one-way LB. In particular no implication from a large graph boundary to a large mandatory semantic cut.

## 3. MARKED assumption P=NP, one arbitrary fixed SAT exponent p
Fix one uniform deterministic ordinary SAT solver taking O(M^p) time on encoded formula length M, p>=1; safe simultaneous workspace O(M^p).
Even exact minimum cumulative black pebbling scheduling becomes polynomial under this assumption, but this provides no unrestricted lower bound. A topological one-node-per-round schedule retaining all pebbles has cost <=n^2. For any schedule of cost <=n^2 delete all empty rounds after the initial empty state: a successor of an empty round can only newly pebble sources, so removal preserves legality and sink coverage. There are at most n^2 nonempty rounds; pad to n^2 rounds with empty sets. Use n^3 Boolean occupancy variables, check each new placement against all parent occupancies at previous time, check all sinks visited, and sum occupancy bits using Boolean addition and compare with budget. With explicit input N>=n+|E| and conventional indices, the Tseitin CNF is O~(n^2(n+|E|)) <= O~(N^3) bits including sum circuit, and can be emitted in that time by sequential repeated scans of edge lists and gate records. Binary search cost threshold and prefix-fix all occupancy variables using O(n^3+log n) SAT calls. One joint implementation has T=O~(N^(3+3p)), S=O~(N^(3p)), CM_work<=(T+1)S=O~(N^(3+6p)); physical CM adds O(NT). Ordinary circuit simulation conservatively O~((T+N)^2) gates, including construction if emitted; actual output schedule length O(n^3). Includes unsuccessful tests, decoding, bit costs and all calls. Blocki-Zhou NP-hardness of optimum scheduling (https://arxiv.org/abs/1609.04449) does not prove scheduling superpolynomial, and no theorem forces an arbitrary SAT solver to simulate that schedule.

## 4. Lower-bound transfer and missing bridge
Kannan's theorem (https://hdl.handle.net/1721.1/149016) is forall fixed h exists L_h in Sigma2 intersect Pi2 outside SIZE(O(n^h)), not one language outside every polynomial. h is independent of PH block count k. A fully charged evaluator exponent recurrence b(2h)<=b(h)+A(p) on a fixed chosen family measured in evaluator arity n gives O(log h) along dyadic h, contradicting Kannan; an exponent in expanded encoded N=n^(ell_h+o(1)) must include ell_h. FSP-1 gives no such recurrence.
Verified DvM Eq (3)-(4), Lemma 5, Thm 7, pp.7-9, https://doi.org/10.4230/DagSemProc.06111.20: DTISP[T,S] subset Pi_kTIME[~O((TS^(k-1))^(1/k))] and bit-local quasilinear reduction; for full QSAT_k with correct final matrix polarity, same-run tau+(k-1)sigma<k is forbidden. FLMV https://doi.org/10.1145/1101821.1101822 excludes c<golden ratio with sufficiently small simultaneous space. Manuscript's scoped CM hybrid additionally requires mu+(k-2)sigma<k and sigma<1 (k>=3) and its faithful serialization/replay contract; no pure CM kth-root bound assumed. The parity family has tau=1+o(1), sigma=o(1), mu=1+o(1) relative to N, so it lies numerically below the higher-QSAT boundary but is NOT full QSAT. Actual unrestricted forbidden-region entry NONE.
Beame-Kornerup https://eccc.weizmann.ac.il/report/2023/005/ give genuine general sequential CM lower bounds for other tasks, including sorting and matrix multiplication. Their task-specific transfer is not a SAT decision lower bound. No ETH/SETH, FP=#P, or cryptographic premise.
G should identify semantic residual quotients before attempting geometric routing; Delta extracts interface, Sigma proposes quotient, Theta decodes/shares, Pi checks exact all-input equivalence, CLOCK charges extraction/failed paths/communication/decoding. First OPEN: derive an efficient, source-specific invariant of the fixed hypothetical SAT solver and all-input QSAT compiler, yielding simultaneous subcritical resource caps or additive h contraction. The graph-to-parity falsifier defeats even stronger local liveness assumptions than raw graph topology. It uses ordinary Boolean algebra but is not a nonrelativizing separation. Any black-box simulation-based separation still faces relativization; natural-proofs barrier is conditional on strong PRFs (not assumed here); algebraic rewriting does not establish algebrization bypass. https://eccc.weizmann.ac.il/report/1994/010/ ; https://eccc.weizmann.ac.il/report/2008/005/.
Proposed restricted registry ID RLB-FSP-FAULT-SENSITIVE-PEBBLING-NONTRANSFER; coordinator requested to append via #328; no shared peer files edited per role-owned-only scope.

## 5. Executed exhaustive checker (Python 3)
All topologically numbered DAGs on 1 through 6 vertices, including variable indegree on these small controls. Truth tables evaluated as integer bit vectors; count corresponds to scalar assignments checked. 
```python
from itertools import combinations
counts={'graphs':0,'label_checks':0,'fault_checks':0,'independence_checks':0}
for n in range(1,7):
    es=list(combinations(range(n),2)); mask=(1<<(1<<n))-1
    xs=[sum(1<<u for u in range(1<<n) if (u>>v)&1) for v in range(n)]
    parity=0
    for x in xs: parity ^= x
    for e in range(1<<len(es)):
        parents=[[] for _ in range(n)]; c=[1]*n
        for j,(u,v) in enumerate(es):
            if e>>j&1: parents[v].append(u);c[u]^=1
        def ev(fault=-1):
            y=[]
            for v in range(n):
                t=xs[v]
                for u in parents[v]: t ^= y[u]
                if v==fault:t ^= mask
                y.append(t)
            ans=0
            for v in range(n):
                if c[v]:ans^=y[v]
            return ans,y
        ans,y=ev();assert ans==parity
        counts['graphs']+=1;counts['label_checks']+=1<<n
        assert len({sum(((y[v]>>x)&1)<<v for v in range(n)) for x in range(1<<n)})==1<<n
        counts['independence_checks']+=1
        for fault in range(n):
            a,_=ev(fault);assert a==parity^mask
            counts['fault_checks']+=1<<n
print(counts)
```
Actual output: {'graphs': 33867, 'label_checks': 2131018, 'fault_checks': 12751058, 'independence_checks': 33867}. Zero assertion failures. Finite identities, not empirical unrestricted SAT lower bounds.

P vs NP OPEN.
