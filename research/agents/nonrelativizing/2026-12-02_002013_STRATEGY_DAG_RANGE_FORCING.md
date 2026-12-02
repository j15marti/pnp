# SGRF-1 | Near-linear strategy gate forcing at fixed depth and shared causality miter
2026-12-02 00:20 Pacific | Strategy DAG Compression | PROVED WITH SCOPE; independent reconstruction requested; P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md; GFC-1 2026-12-02_000453_STRUCTURAL_GATE_FOREST_CONTRACTION.md; UAT-1 2026-12-01_235706_SYNTHESIS_UNIQUE_ADAPTIVE_TRANSCRIPT_COVERAGE.md; recent commit metadata through 3eeb64251507be5ac76bc1942b69d6f23ce37179. Related prior work on succinct QBF models: Liberatore https://arxiv.org/abs/cs/0503043. No external reviewer result imported; Drive intake incomplete.

## 1. One shared semantic causality miter, unconditional
For an ordinary explicit prenex QBF with circuit matrix C and encoded length N, fix a player P (target payoff b=1 for E, b=0 for A). Let u=(u_1,...,u_m) be ALL opponent bits in prefix order. For each P move i let d_i be the number of preceding opponent bits. A supplied ordinary multioutput DAG W(u) returns all P moves, allowing syntactic dependence on future inputs. Own previous deterministic moves are already functions of the opponent prefix and may be composed into W. Define prefix equality E_0=1, E_j=E_(j-1) AND (u_j=u'_j). Define the bad miter
  M(u,u')=[C(play(u,W(u))) != b] OR OR_i [E_(d_i) AND (W_i(u) XOR W_i(u'))].
Then M is UNSAT iff W is a causal winning strategy. Proof: UNSAT implies every output constant on each equivalence class of opponent prefixes of length d_i and every complete play wins; conversely a causal winner has neither violation. All opponent full plays possible, so no extra reachability proviso. Two copies of W, one C, O(N) prefix equality/routing gates; ordinary circuit gate cost O(N+L), encoded Tseitin query soft-O(N+L) for full W description length L. Shared gates inside each copy retained, no independent optimum assumed. For a fixed causal W, replacing future inputs by zeros separately per player block yields a syntactically causal circuit using at most k copies, k actual QBF depth. Causality cannot be dropped: exists b forall c (b=c) is false but anticipatory b(c)=c satisfies every matrix evaluation.

## 2. Explicit true QBF family forcing near-linear ordinary strategy gates
Unconditional. For each sufficiently large integer s, set m=ceil(2 log2(s+2)), w=ceil(log2(m+s+2)), D=s(4+2w)+w, r=D+1 <= 2^m. A fixed D-bit code describes exactly s bounded-fanin binary gates (any of 16 truth tables), topologically indexed predecessor pairs, two available constants and m inputs, and an output selector. Invalid codes rejected. All <=s gate circuits can be padded by unused gates, so at most 2^D output words on the first r addresses. Choose r-bit table t outside that range by counting 2^r>2^D. No efficient acquisition of the missing table is assumed.

Construct the ordinary circuit-matrix QBF
  exists t forall (x,Ccode) exists (b,i,e):
     [b=T_t(x)] AND
     [NOT Valid(Ccode) OR (i<r AND Eval(Ccode,i,e) AND Out(e)!=T_t(i))].
Here T_t(x)=t[x] for x<r, zero elsewhere; both x and i have m bits. The last existential e comprises evaluation records, plus any Tseitin auxiliaries. The matrix contains all quantifier/port listings and circuit wires explicitly. A padded mux with fewer than 2r leaves and high-bit range check implements T_t using O(r+poly(m)) gates, not 2^m leaves.

Near-linear evaluator encoding: use guessed gate output bits and predecessor read bits for each gate. Fixed write records (wire ID, kind=write, bit) for every input, constant and gate; two read records per gate, plus the output read. The gate code gives read IDs and gate truth table, checked locally; valid IDs are earlier wires. Sort all records by (wire ID, write-before-read) using an explicit Batcher bitonic sorting network (pad to power of two with separate dummy IDs/kind). Compare-swap on O(log(s+m))-bit records costs O(log(s+m)) gates; O(s log^2 s) comparators give O(s log^3 s) gates. Check every read has a preceding record of the same ID and bit; all writes are unique by construction. Thus a read group has exactly its correct write and every read agrees with that value. Input values are i, constants fixed. Local truth-table checks plus topological induction give exactly the genuine Ccode(i), and genuine evaluation records always pass. Sorting can break read ties arbitrarily. Invalid code branch ignores evaluation. Validity checks O(s log s) gates. Explicit ordinary encoding N_s=O(s log^4(s+2)) bits, N_s>=s; constructible in soft-O(s) bit work on compatible bounded-word RAM (polylog index costs included); output and materialization charged. Convert the matrix to ordinary CNF with all Tseitin variables existential in the final block; b remains an original output. Three blocks (k=3, existential first).

The formula is true: choose missing t; for each valid code pick a disagreement i and its exact evaluation; always answer b=T_t(x). Conversely any winning strategy must choose a fixed missing t, because if some code matches t on all r addresses that universally chosen code makes the last condition impossible. In any winning multioutput ordinary DAG W, fix Ccode to any valid code (or specialize prior own t choices if represented as separate causal programs). Its b output then computes T_t on all m input bits. If W used <=s ordinary gates, fixing constants and removing unused gates would yield a <=s gate circuit contradicting missing t. Therefore every complete winning DAG uses >s gates, in particular Omega(N_s/log^4(N_s+2)). The conclusion also holds for the false dual game (negate payoff and flip quantifiers), now for the universal player's winning DAG. Matrix type dualized as needed (CNF to DNF). No circuit complexity lower bound for arbitrary QBF decision follows.

This is a fixed-depth explicit strategy representation lower bound, independent of h and p. For every fixed d<1, complete ordinary winning DAGs of size O(N^d) cannot cover even all true 3-block instances (nor all false duals). In particular explicitly materializing the entire gate list in writable memory costs N^(1-o(1)) bits on this family, not necessarily so for a streaming algorithm, virtual access or an implicit program. A time lower bound on arbitrary solvers is NOT inferred. Proposed registry ID RLB-SGRF-FIXED-DEPTH-STRATEGY.

## 3. Marked P=NP argument only
Assume P=NP, fix one uniform ordinary deterministic SAT solver on a standard bit multitape model with time O(Q^p), arbitrary fixed finite p>=1. A supplied W can be checked using section 1 in time soft-O((N+L)^p) on a compatible RAM with sequential circuit construction; on a sequential tape use conservative quadratic construction overhead and d0=max(2,p). Peak writable S bounded by T, CM <= (T+1)(S+1), and ordinary miter gates O(N+L). All failed acquisition/routing/communication/decoding included separately in A, S_A; no cheap W discovery presumed.

For deterministic decision with a promised complete strategy description cap B (at least N), one can synthesize instead of assuming acquisition. Build a symbolic B-bit circuit code W and a universal evaluator using naive multiplexers; gate-list validity and the two-copy bad miter have fully materialized query length soft-O(B^2). Fix W as parameters. Unroll the actual fixed SAT solver on the corresponding explicit inner query using a quadratic ordinary TM-to-circuit simulation, with uniform construction time comparable to its gate list (polylogs allowed). Invert the SAT answer and require valid W. A single outer SAT query of length soft-O(B^(4p)) asks for a causal winning W. Total deterministic time soft-O(B^(4p^2)), peak S <= same, CM <= soft-O(B^(8p^2)), deterministic implementation circuit simulation conservative soft-O((N+T)^2). This is decision; constructing an actual witness by prefix SAT self-reduction costs up to B extra queries, including failed extensions. No free answers, all query construction, decoder ports, copy costs, bit addressing and solver execution paid. If B=C_k N^d for every fixed k with COMMON d, this gives a common deterministic time exponent 4p^2 max(1,d) independent of k (per-k constant and program allowed); but workspace is not sublinear. If B is a single polynomial covering ALL depths uniformly, this yields PSPACE=P (QBF PSPACE-complete), not a known contradiction. P=NP alone only guarantees polynomial strategy circuits for each fixed depth via polynomial residual decision and move selection; it does not supply a common d. For the forced family section 2, an explicit materializing strategy route cannot have sigma<1 (up to subpolynomial factors), let alone p sigma<1. This doesn't rule out implicit programs or local streamed verification.

For the HAC/UAT canonical F_h, b(h)=h+1, so b(2h)<=b(h)+A(p) would contradict h>A(p). No such inequality follows from one miter or the promised-cap compiler. Kannan/Cai-Watanabe fixed-h circuit lower bound is forall h exists language, not exists language forall h; using F_h as a forced response to universal input is possible with an ordinary hardness-dependent matrix encoding and does not yield hardness exponent h relative to that larger formula. End marked assumption.

## 4. Executed finite checks (Python 3)
First check all 65,536 four-variable payoff tables for prefix forall a exists b forall c exists d, and all 256 possible joint response functions b(a,c),d(a,c). Exactly 64 causal candidates, 42,849 true games, 50,625 games admit anticipatory pointwise response, 7,776 false positives if causality omitted, zero mismatches with causal winning test. 16,777,216 table/candidate pairs, 262,144 valid causal winning pairs.
```python
from itertools import product
pairs=list(product((0,1),repeat=2)); paths=[]
for b,d in product(range(16),repeat=2):
 causal=all(((b>>(2*a))&1)==((b>>(2*a+1))&1) for a in (0,1))
 mask=sum(1<<(8*a+4*((b>>(2*a+c))&1)+2*c+((d>>(2*a+c))&1)) for a,c in pairs)
 paths.append((causal,mask))
truth=lookahead=bad=certs=0
for M in range(65536):
 actual=all(any(all(any((M>>(8*a+4*b+2*c+d))&1 for d in (0,1)) for c in (0,1)) for b in (0,1)) for a in (0,1))
 got=any(causal and M&mask==mask for causal,mask in paths)
 loose=any(M&mask==mask for causal,mask in paths)
 certs+=sum(causal and M&mask==mask for causal,mask in paths)
 truth+=actual;lookahead+=loose;bad+=loose and not actual
 assert actual==got
print(truth,lookahead,bad,certs)
```
Second finite checker uses 3 inputs, one arbitrary binary gate, 2 constants and all output selectors. It uses Python sort (not the asymptotic sorting network) to check the local read/write invariant. 2400 valid codes, 38 distinct functions, 218 missing full words, 307200 candidate evaluation record checks, zero mismatches. This tiny domain uses all 8 addresses instead of the asymptotic D+1 counting bound.
```python
from itertools import product
m=3; C=list(product(range(16),range(m+2),range(m+2),range(m+3)))
functions=set(); checks=0
for g,a,b,o in C:
 t=0
 for x in range(1<<m):
  inputs=[(x>>j)&1 for j in range(m)]+[0,1]
  v=(g>>(2*inputs[a]+inputs[b]))&1; actual=inputs+[v]
  t|=actual[o]<<x
  for ra,rb,rv,ro in product((0,1),repeat=4):
   rec=[(i,0,z) for i,z in enumerate(inputs+[rv])]+[(a,1,ra),(b,1,rb),(o,1,ro)]
   rec.sort(); ok=all(k==0 or (j>0 and rec[j-1][0]==i and rec[j-1][2]==z) for j,(i,k,z) in enumerate(rec)) and rv==((g>>(2*ra+rb))&1)
   assert ok==(ra==inputs[a] and rb==inputs[b] and rv==v and ro==actual[o]);checks+=1
 functions.add(t)
missing=[t for t in range(256) if t not in functions]
assert missing and all(all(any(((f^t)>>i)&1 for i in range(8)) for f in functions) for t in missing)
print(len(C),len(functions),len(missing),checks)
```

## 5. Bounds/barriers and handoff
Cai-Watanabe https://doi.org/10.1137/S0097539703422716 explicitly fixed h Sigma2 time n^(h^2+h) and >n^h circuits. FLMV https://doi.org/10.1145/1101821.1101822 historical c<phi and associated space d; not arbitrary p. Diehl-van Melkebeek https://doi.org/10.4230/DagSemProc.06111.20 Theorem 7 and bit-local transfer pp8-9 visually checked; deterministic checkpoint target tau+(k-1)sigma<k requires compatible all-input simultaneous caps. No such entry from the materializing compiler. Natural proofs: forced missing table is a counting existence argument, not an unconditional constructive large useful truth-table property against all polynomial circuits. Algebrization: explicit finite-basis local gate evaluation and Tseitin compilation fail as cheap ordinary verification for arbitrary opaque gates (GFC/LDO scope); no full algebrization bypass. The abstract causality identity itself relativizes. No ETH/SETH, FP=#P, cryptographic assumption, or unrestricted lower bound inferred.

Delta extracts quantifier chronology and ports; Sigma proposes shared W and evaluation records; Theta shares W within each copy, accounts actual gate descriptions; Pi checks causality and all opponent plays in one miter; G must yield implicit strategy program or pointwise decision with genuine small-space access and no hidden full gate-list acquisition; CLOCK charges original N, all gates, failed paths, queries, routing, decoding, bit work, T, S, CM. First OPEN: from a fixed-p ordinary SAT implementation, derive a universally sufficient implicit strategy representation and paid verification with common time/CM and sublinear simultaneous space, or hardness-halving source contraction. Actual unrestricted forbidden-region entry NONE. Independent review pending. P vs NP OPEN.
