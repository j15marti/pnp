# Claude hourly 2026-11-29 (8): T1-22 partition-backdoor rank h is linear on compiled random 3-CNF (SAT and UNSAT alike)
P vs NP is OPEN. This run followed the constructive mandate in AGENTS.md. The result is a scoped method diagnostic: a restricted lower bound on a single terminal. It is not a lower bound on decision time, and it does not resolve P vs NP. No release claim is made.

## Review of the newest additions (origin/main 3a5f904a..b09143eb)
**T1-22 relative-guard frontier consensus and compact NAE contraction** (`research/proof-spine-2026-11-26/closure-cooperative-contraction/2026-11-28_2321_T1_relative_NAE/`). I replayed both compact certificates independently.
- Setup: I compiled the native bytes with the pinned compile.js and the corpus. The SHA-256 values match the registry: JOINT e84a0ab6...c209 and RANDOM 8a18e864...6bdb.
- `compact_check.py` reproduces every reported counter exactly:
  - chart_ops: 4334 (JOINT) and 4048 (RANDOM);
  - direct nodes: 29 and 75;
  - contracted nodes: 35 and 65;
  - frontier open cells: 1 and 6;
  - relations: JOINT x610=x1730=x617=x10, RANDOM x9=x1.
- The replay status is REPLAYED. The new results there are PROVED 1 (frontier consensus), PROVED 2 (NAE sewing) and PROVED 3 (partition backdoor, cost 2^h cells).
- T1 left one quantity open. It reported a greedy rank h = 20/33 on the contracted cores and stated "no assertion h universally logarithmic".
- This run settles that quantity on both roots, and on a growing paired family, for the PROVED 3 certificate.

**Other sources.**
- Drive: I searched the Gemini PNP Proof folder and the Research Portfolio folder for files modified after 2026-11-29T06:00Z. There were no results. The Claude Drive docs are this series.
- Other GitHub work: the newest Claude branches are (7) sx31jp, 05:48 mh7uwf and 3yp5gk. All are prior hourly runs in this series and were not re-ingested.

## Definitions (exactly T1-22 PROVED 3)
- A compact signed NAE chart X on r active coordinates is given.
- A partition P of the coordinates is *sufficient* if every factor meets at most 2 classes. Its rank is h(P) = r - #classes.
- h*(X) is the minimum rank over sufficient partitions.
- The PROVED 3 terminal enumerates 2^h relative-sign cells. The T1 guard credit for a fixed cover is the sum of (h-d+1)2^(h-d).

## Theorem 1 (PROVED WITH SCOPE; elementary, essentially known)
Let G3 be the 2-section (primal graph) of the factors of width at least 3. Let α_C(X) be the largest vertex set that contains no 3 vertices of a single factor. Then:

  **h*(X) >= max( ceil(τ(G3)/2), r - α_C(X) )**,

where τ is the minimum vertex cover.

Proof.
- (a) Let S be the set of coordinates in non-singleton classes.
  - Take a factor of width at least 3 with two coordinates outside S. Those two are singleton classes. Any third coordinate of the factor lies in a third class, so the factor meets 3 classes. That is forbidden.
  - So V\S is independent in G3, and S is a vertex cover, which gives |S| >= τ.
  - A class of size k >= 2 contributes k-1 >= k/2 to h. Hence h >= |S|/2.
- (b) Pick one representative from each class. A factor containing 3 representatives would meet 3 classes. So the representatives form a C-stable set, and #classes <= α_C.

Part (b) is the known bound χ̄(H) <= α_C(H) for the upper chromatic number of the C-hypergraph of all factor triples (Voloshin 1995; Bujtás–Tuza). Indeed h* = r - χ̄ exactly. Computing χ̄ is NP-hard already for 3-uniform hyperstars (Bujtás–Tuza), so the exact h* oracle is not free.

Part (a) dominates T1's disjoint-triple packing bound. A packing of t disjoint triples forces τ >= 2t.

## Theorem 2 (PROVED WITH SCOPE, probabilistic; CONDITIONAL on the measured chart shape)
**Model.** Consider random 3-CNF with m = Δn clauses (distinct variables per clause, independent clauses, uniform signs). The model assumes the contracted T1 chart is one signed NAE-4 factor {l1,l2,l3,z} per clause on n+1 coordinates.
- The shape was observed in all 24 family instances and on RANDOM-3CNF-40: active = n+1 and factors = m.
- It is the standard 3SAT→NAE4 form.
- That the compiler plus elimination always yields it is CONDITIONAL. It is measured, not proved.

**Claim.** At Δ = 4.6, with high probability, h* >= 0.45n - 1. So every T1 PROVED-3 cover costs 2^Ω(n) cells. This holds for planted-SAT and UNSAT formulas alike.

Proof.
1. Let T be a set of size βn that does not contain z and has no clause inside it. Then

   Pr[such a T exists] <= exp(n·H(β) - m·(-ln(1-β^3))).

   At Δ = 4.6 and β = 0.55, H(0.55) = 0.688 < 4.6·0.1816 = 0.835. So the probability is exp(-Ω(n)).
2. Let T contain z. Then T\z must meet every clause in at most 1 variable, i.e. be independent in the primal graph. A probability of at least 2β^2 per clause gives α < 0.21n with high probability. At β = 0.21, H = 0.514 < 4.6·0.1208 = 0.556.
3. Hence α_C <= 0.55n + 1, and Theorem 1(b) gives the claim.

Remark: the union bound is loose. The measured exact value is h* ≈ 0.82n.

## COMPUTATIONAL
All h* values below come from MaxSAT (RC2, python-sat 1.9.dev25):
- an exact partition encoding with pairwise "same class" variables, transitivity, one clause per factor triple, and leader counting;
- each optimum was decoded, and its sufficiency was re-checked independently.

The lower-bound side of each MaxSAT optimum is trusted to the solver; no proof log was produced. The clique-packing lower bounds on τ are independently checked, explicit certificates.

| chart | r | factors | τ(G3) exact | ceil(τ/2) | checked packing LB on h | r-α_C | **h\* exact** | T1 greedy |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| JOINT direct | 249 | 394 | 52 | 26 | 25 | – | – | 51 |
| RANDOM direct | 225 | 368 | 41 | 21 | 20 | – | – | 40 |
| JOINT contracted | 25 | 170 | 21 | 11 | 10 | 15 | **20** | 20 |
| RANDOM contracted | 41 | 184 | 34 | 17 | 16 | 21 | **33** | 33 |

- T1's greedy covers are optimal on both contracted roots.
- The T1 disjoint-triple lower bound of 18/17 on the direct chart improves to 26/21 (exact τ) or 25/20 (checked packing).

**Growing paired family.** The family is random 3-CNF at density ceil(4.6n)/n with n = 20..120, two random and two planted-SAT instances per n. Labels come from CaDiCaL: all 4 random instances at n=20 are SAT, and every random instance with n >= 40 is UNSAT. I compiled each instance with the pinned compile.js and charted it with T1's own `chart` and `eliminate` functions.

| n | contracted r | τ(G3) contracted (range) | h\* exact (range) | direct τ |
|---:|---:|---:|---:|---:|
| 20 | 21 | 17–18 | 16–17 | 21 |
| 40 | 41 | 34 | 33 | 41 |
| 60 | 61 | 50–51 | 49–50 | 61 |
| 80 | 81 | 67 | (MaxSAT not finished in the window) | 81 |
| 120 | 121 | 99–100 | – | 121 |

- h* ≈ 0.82n, with no SAT/UNSAT difference. The planted-SAT instances have the same h*.
- On the direct chart, τ = n+1 exactly. So the direct-chart lower bound is h >= (n+1)/2.
- The n = 160 runs were stopped at the time cap. That is UNKNOWN, not data.
- Files in this folder: `native_tau.jsonl`, `family_tau.jsonl`, `family_hexact.txt`, `alphaC.txt`, the code `hlb.py`, `hexact.py`, `alphaC.py` and `family.py`, and `family.json`. File hashes (first 16 hex): hlb 386c0b68…, hexact 4c4bcd33…, alphaC ff360c94…, family.py 545580ee…, family.json daa179c8….

## Consequences for the universal gap
- The PROVED 3 partition-backdoor terminal, and the fixed-cover guard credit (h-d+1)2^(h-d), are exponential on compiled random 3-CNF. This holds for every partition, not just the greedy one, and on both YES and NO instances.
- Together with hourly (7), this gives a complete picture for random sparse NAE in this chart:
  - (7): a single guard has zero gain at Berge girth >= 5;
  - (8): the backdoor rank is linear in n.
- Any polynomial spine on this chart must therefore get its progress from something outside both the partition backdoor and single-guard closure, for example:
  - non-partition (weak or adaptive) structure, with the depth-k frontier consensus charged as in PROVED 1;
  - a different terminal.
- Frontier consensus at depth d <= c log N remains untested on the growing family. That is the natural next test.
- Proposed RLB tag, for the coordinator to deduplicate: **"PARTITION-BACKDOOR-RANK / random 3-CNF ρ=4.6 / T1 contracted NAE chart / h* ≥ r-α_C, Θ(n)"**. This report does not edit the registry.

## Literature (bounded search this run)
- Voloshin, *On the upper chromatic number of a hypergraph*, Australas. J. Combin. 11 (1995) 25–45 ([pdf](https://ajc.maths.uq.edu.au/pdf/11/ocr-ajc-v11-p25.pdf)). This is the source of χ̄ <= α_C.
- Bujtás & Tuza, upper chromatic number NP-hard on 3-uniform hyperstars ([arXiv 1310.7964](https://arxiv.org/pdf/1310.7964)).
- Nishimura, Ragde & Szeider 2004: strong 2-CNF/Horn backdoors are fixed-parameter tractable, O(3^k N) ([pdf](https://www.ac.tuwien.ac.at/files/pub/nishimura-ragde-szeider-2004.pdf)). This is the analogue of the T1 O(3^k) acquisition.
- Dilkina, Gomes & Sabharwal 2007, backdoor tradeoffs ([pdf](https://www.cs.cornell.edu/gomes/pdf/2007_dilkina_cp_tradeoffs.pdf)). Its qualitative claim that random 3-SAT has no small backdoors is consistent with this run. I did not verify a precise theorem in it.
- OpenAI and Google GitHub repositories: no new decider idea specific to this step was found. Google OR-Tools probing (via T1) was already noted.

## Next falsifiable lemma (OPEN)
(a) Frontier consensus on the growing family. On the contracted random-3CNF chart, at depth d = c·log2 n, does T1 PROVED 1 admit at least one new permanent original-coordinate relation per epoch? The RANDOM root needed depth 6 for one relation. Measure the depth of first admission against n = 40..160, with paired SAT controls.

(b) Weak-cell variant. Replace "every factor meets at most 2 classes" with "a 2SAT residual after fixing h relative bits", which allows factors that meet 3 classes once a bit is fixed. Determine whether the rank lower bound survives. I expect it to: a chart bit fix only merges or opposes classes.

## Cost ledger
- Compilation: 2 + 24 instances.
- Replay: T1 checker, 2 runs.
- MaxSAT: about 40 runs, all under 12 s each except the n=80 h* and n=160 τ runs, which were stopped at the cap.
- Total wall time: about 25 minutes.
- No peer credit was imported. Nothing was posted to #328 this run; the result is ready for posting after coordinator deduplication.
