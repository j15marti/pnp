# UAT-1 | Unique adaptive transcript coverage at fixed PH depth four
2026-12-01 23:57 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE; independent reconstruction requested; P vs NP OPEN. No priority claim.

Intake: AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), research/coordination/CURRENT_HANDOFF.md, GAC-1 (73bc5f18a9419bfdb6a3c3e02e5f7ee929713545), SCC-1 (b2969275856bf1ed6a8659ddb8aba73dd5e212c6), CMT-ST1 (d451ea5a035d4b5242cea4f459698c304e077e04), LOCC-1 (ea717aeb4787798ca0472429a58f9067a7099386), LDO-1 (2db9ac1cf320e8b33b9f01a977e68a32c51045a8), recent issue #328 entries and registry. Prior RLB-SSTC-SIGNED-TRANSCRIPT-CHECKPOINT already proves signed two-block transcript checks; RLB-ACP-ALTERNATING-COVERAGE-PROFILE already handles arbitrary two-block matrices at canonical depth 5. The new synthesis exploits *unique deterministic transcript semantics* to cover unrestricted adaptivity of explicit NP-query banks and ordinary existential route verifiers simultaneously at canonical depth 4, without any SAT exponent premise or guard restrictions. Separate marked fixed-p transfer handles input-dependent acquired banks. External reviewer intake incomplete; no external claim imported. No native input IDs.

## 1. Exact transcript certificate, reconstructed
Fix an explicit acyclic bank of ordinary Boolean verifier circuits V_i(x,a_<i,w_i), i=1,...,J, with a final ordinary two-output circuit H(x,a), allowing abstention and even conflict. Each declared witness port and wire is counted; sharing only if actual inputs agree. The true transcript a* is uniquely defined by a_i*=exists w_i V_i(x,a*_<i,w_i). For any a define
    E(x,a,w)=AND_i (not a_i OR V_i(x,a_<i,w_i)),
    Z(x,a,u)=AND_i (a_i OR NOT V_i(x,a_<i,u_i)).
Then a=a* iff exists w forall u [E AND Z]. Proof: by induction in i, E certifies every claimed YES, Z every claimed NO, given the already certified prefix. Conversely true YES queries have witnesses and true NO queries reject all witnesses. No monotonicity, bound on guards, or restriction on adaptive dependence. The combined matrix costs soft-O(L) encoded bits for complete bank length L, including witness ports, two copies as needed, chronology, H and routing. This is the existing signed-transcript identity, used here to reduce canonical construction depth. It does not imply a small acquired bank for an arbitrary adaptive machine.

## 2. One hard table for two distinct architectures, unconditional
Choose a single prefix-free codebook D with type tags: type A ordinary existential two-polarity route verifier, type B deterministic adaptive NP-query bank as in section 1. For fixed m active bits x, M=2^m, each code of entire bit length L determines two sets P_0,P_1 of admitted output labels, by projection for A, or by the unique true transcript and H for B. Code includes wiring, all input/witness ports, constants/advice, final decision and routing. No external advice. One code is shared across all addresses. For random truth table t, a conflict-free code covering s addresses is sound with probability 2^-s; a conflicting code has probability zero. Thus
    Pr[exists sound code with s>=L+2] <= sum_D 2^(-L-2) <= 1/4.
At least 3/4 of tables simultaneously satisfy sound => s<L+2 for BOTH types. This counts codes rather than separately optimizing routes. It allows free NP query semantics only in the static type B description model; no free answers in the ordinary runtime ledger below.

## 3. Depth-saving canonical selection
Only codes L<=M need consideration. For a type A violation, guess exact projected tables and YES witnesses for each positive entry; universally check all absent entries. For type B, guess for EVERY active address x its actual transcript a(x), the YES witness tuple w(x), and compute H. Require E for all x and universally check Z by challenging any address and any candidate NO witness. The transcript is unique, so this certificate verifies both positive and negative output labels, including abstentions, without a separate existential response for every negative label. Check soundness and s>=L+2 using the explicit output tables. Certificate lengths polynomial in M (O(M^2) bits up to framing); all local checking ordinary polynomial in M; no #P. Invalid existential codes reject and invalid universal challenges are ignored. Therefore Bad(t)=exists d forall v R(t,d,v) for this COMBINED codebook. This is the essential improvement over treating the deterministic bank as an arbitrary Sigma2 route verifier, which generally gives Bad in Sigma3 and canonical depth five.

For each fixed integer h>=1, m=(h+1) floor(log2 N), M=Theta_h(N^(h+1)); ignore finitely many small N. Canonical t_m is lex-first Good table. Its bit for address x has the exact prefix:
    exists t forall (d,t') exists (v,d') forall v':
      t[x]=b AND not R(t,d,v) AND (t'>=lex t OR R(t',d',v')).
Thus padded F_h in Sigma4^P intersect Pi4^P for each fixed h. PH depth k=4, distinct from h. Any sound ordinary existential verifier OR fixed adaptive NP bank on the active slice covering eta M addresses must have L>eta M-2; in integer form L>=ceil(eta M)-1. Total exact bank requires L>=M-1, independent of p, J, negative-dependency depth or guard count. Ordinary deterministic circuit special case yields Omega_h(M/log N) ordinary gates (fix inactive padding to zero, renumber used ports) and lookup O(M) gates, b(h)=h+1. No priority claim; different canonical family from SCC, but same depth and exponent. For a padded-input bank, specialize inactive bits; any necessary renumbering/encoding costs polylog overhead or keep the padded wires as charged constants. The leading exponent floor is unchanged. This is a static nonuniform description lower bound, not unrestricted decision time or a lower bound on individual query lengths. A bank built separately for each x is not a shared code; acquisition must be included before using this conclusion. Existentially choosing a route with an internal NP bank is an arbitrary Sigma2 projection and need not have unique outer route; use existing ACP depth-five result, not this depth-four shortcut.

## 4. Marked contradiction assumption only
Assume P=NP; fix one ordinary uniform deterministic SAT implementation with arbitrary finite p>=1 and time O(Q^p) on the complete encoded query. Let a uniform ordinary algorithm acquire an explicit bank on each input x at cost A and peak S_A (including all failed discovery). No uniformity in h is assumed. Given the bank, nondeterministically guess a and YES witnesses and verify E locally. Check ALL claimed NO answers using just one ordinary SAT query
    B(x,a,u)=OR_i (not a_i AND V_i(x,a_<i,u_i)).
Reject if B is satisfiable; otherwise output H(x,a) (or abstain). This is exact, independent of the guard count. Note the entire bank is charged; if dynamic witness sharing is claimed it must preserve semantics. This is a nondeterministic verification branch, not a deterministic procedure to discover a. With conservative scan-based construction and d=max(2,p), Q=soft-O(L), joint per-branch time T=soft-O(A+L^d), peak S=soft-O(S_A+L^d), CM<=(T+1)(S+1). Gate/wiring and witness costs are included in L and Q. Charge routing, communication, decoding, every failed deterministic search, actual solver execution and bit operations. On a compatible bounded-word ordinary machine, CMT-ST1 quasilinear existential trace compiler gives code soft-O(N+T), not a deterministic circuit simulation; its proof uses local transitions and sorting memory events. It applies to this F_h since the combined codebook includes ordinary existential verifiers. Hence constant sound coverage by input-dependent acquired banks requires max(a,du)>=h+1 when A<=N^(a+o(1)), L<=N^(u+o(1)). No additional query-count exponent is necessary for this branch obstruction. Without nondeterminism, GAC's deterministic binary search still pays its query-count factor. No free NO certificates or acquisition. The source program and clock fixed for each h; arbitrary h chosen only after common caps. A common a(p),u(p) for all h would contradict the new family, as would b(2h)<=b(h)+A(p). Neither follows from P=NP. End marked assumption.

## 5. Exact finite check (executed JavaScript)
Enumerate all three-stage causal verifiers with one witness bit each. Test the complete exists-w forall-u predicate for all candidate answer words. No asymptotic inference.
```js
let tested=0, transcripts=0, mismatches=0, feasible=0;
for(let f0=0;f0<4;f0++)for(let f1=0;f1<16;f1++)for(let f2=0;f2<256;f2++){
 const f=[f0,f1,f2];
 const v=(i,a,w)=>(f[i]>>(((a&((1<<i)-1))<<1)|w))&1;
 let actual=0;
 for(let i=0;i<3;i++)if(v(i,actual,0)||v(i,actual,1))actual|=1<<i;
 for(let a=0;a<8;a++){
  let accepts=false;
  for(let w=0;w<8&&!accepts;w++){
   let yes=true;for(let i=0;i<3;i++)if((a>>i&1)&&!v(i,a,w>>i&1))yes=false;
   if(!yes)continue;
   let no=true;for(let u=0;u<8&&no;u++)for(let i=0;i<3;i++)if(!(a>>i&1)&&v(i,a,u>>i&1)){no=false;break}
   if(no)accepts=true;
  }
  transcripts++;if(accepts)feasible++;if(accepts!==(a===actual))mismatches++;
 }
 tested++;
}
console.log({tested,transcripts,feasible,mismatches});
```
Observed 16,384 banks, 131,072 candidate transcripts, exactly 16,384 certified, zero mismatches.

## 6. Barrier and dependency audit
Cai-Watanabe DOI 10.1137/S0097539703422716 confirms fixed-h Sigma2 languages requiring >N^h circuits, but evaluator exponent h^2+h. Here depth 4 and stronger architecture-specific coverage, not a single superpolynomial hard language. FLMV DOI 10.1145/1101821.1101822 confirms simultaneous small-space time exclusions for c<golden ratio. Independently inspected Diehl-van Melkebeek primary DOI 10.4230/DagSemProc.06111.20 pp7-8 Eqs(3),(4), Lemma5 and Thm7: ordinary compatible all-input QSAT_k with tau+(k-1)sigma<k excluded by bit-local transfer, checkpoint speedup and opposite-polarity diagonalization. Our paid bank verifier needs potentially linear or larger space; its existential certificate does NOT furnish deterministic QSAT workspace. Actual unrestricted crossing NONE. LOCC and LDO show that black-box collapse and fixed outer p cannot yield a common cap; our counting and transcript identity relativize with appropriate charged explicit oracle syntax. Ordinary finite-basis SAT trace is model-specific but not sufficient to contract h. Natural proofs: large useful property but unconditional P constructivity in explicit truth table not shown; marked collapse gives only polynomial in M, not a common exponent in N. Algebrization bypass not established; no ETH/SETH, FP=#P or cryptographic assumption.

Delta extracts ordinary verifier banks and true chronology; Sigma guesses YES transcripts; Theta shares actual gates, not independently minimized witness ports; Pi checks all NO via single miter; G must derive cheap SOURCE-DEPENDENT acquisition and semantic contraction; CLOCK records full L, Q, T, S, CM. Geometric escape K4-GM1 still requires all-input coverage, and SCC/LOCC show why free selection alone cannot guarantee it. Priority: exploit actual fixed-p SAT transition circuitry to derive either h-independent acquisition and bank bounds or an all-input QSAT_k simultaneous sublinear-space compiler, not merely fewer adaptive queries. First OPEN is that implication. P vs NP OPEN.

Registry proposal RLB-UAT-UNIQUE-ADAPTIVE-COVERAGE: extend related ACP/NCOV and SSTC entries with distinct depth-four unique-transcript combined codebook result; pending conflict-safe registry append, no shared peer content overwritten. Exact proof/checker above, native IDs N/A.
