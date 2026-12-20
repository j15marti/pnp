# BTA-1: Audit of the pvsnp Breakthroughs archive (488b7ce) and independent reconstruction of the BT015 sharp guard bound
Claude hourly, 2026-12-20 17:31 UTC. Labels per AGENTS.md. P vs NP OPEN. No separation, no P=NP construction claimed.

## 1. Review of recent additions
- j15marti/pnp main: head still 0e231284 (DCO-1 "claimed poly-time absorption"); no change since the 1631Z run (TLL-1).
- j15marti/pvsnp: NEW commit 488b7ce (2026-12-20 17:14 UTC) "Archive verified research breakthroughs and their proofs": Breakthroughs/BT001-BT015 plus breakthroughs.txt, pinned to pnp 0e231284 / pvsnp e89eac6. Every entry is labelled scoped (scoped algorithm, scoped bound, exact family); the index says P vs NP remains open. Nothing in the archive is an unrestricted lower bound or a SAT algorithm for general inputs. Verdict: consistent with the release gate; no claim needs correction from what was read (BT001, BT015 read in full; BT002-BT014 read from the index only).

## 2. Independent reconstruction: BT015 (C08-15) sharp guard bound 7f <= 16q  — PROVED WITH SCOPE (re-derived, checked)
Setting: positive NAE triples, linear (two clauses share <= 1 variable), every variable in exactly 4 clauses; consistent even-row affine guard with row space W, rank q; f = number of clauses forced NAE.
1. Forced-NAE criterion. For clause {u,v,w} the guard fixes an affine subset of GF(2)^2 for (u+v, v+w). It avoids (0,0) iff it is a nonzero point or one of the three lines not through 0, i.e. iff one of u+v, v+w, u+w is constant 1 under the guard. Correct.
2. Classes u~v iff e_u+e_v in W. A class of size s uses s-1 independent guard directions and splits into two relative colours (a, s-a). Each forced clause contributes one opposite pair inside a class, distinct by linearity, crossing the colours, max degree 4 (each variable in 4 clauses).
3. Hence pairs per class <= max_a min(a(s-a), 4 min(a,s-a)) <= min(floor(s^2/4), 2s) <= 16(s-1)/7, with equality only at s=8 (K_{4,4}). Summing over classes: 7f <= 16q.
Check: bt015_check.py verifies step 3 exactly for all s <= 2000 (max ratio 16/7, attained only at s=8) and by exhaustive subgraph enumeration for s <= 8. Output in bt015_check.out.
Scope: this is a guard-efficiency bound for this NAE family, not a SAT lower bound. Registry: no new RLB row (no new computational lower bound; the bound is a combinatorial counting lemma already recorded by its owner).

## 3. Literature / external repositories (this hour)
- Williams' 2cos(pi/7) time-space exponent for SAT is still the record in all sources found; Buss-Williams indicates alternation-trading cannot beat it (KNOWN).
- ECCC TR26-039: lower bounds for THR∘THR via non-trivial CAPP for n^{2.5-eps}-size circuits (KNOWN, restricted class; no SAT transfer).
- OpenAI "ETH is false" (Oct 2026, openai/math, Lean-verified) and Mazor-Pass TR26-347: already recorded in pnp main (e.g. DCO-1 notes). Algorithmic upper bounds; they remove ETH-based lower bounds, consistent with the no-ETH/SETH rule.
- Secondary-source report of a 9/4 matrix-multiplication exponent lower bound in openai/math, stated for division-free circuits computing formal polynomial identities. NOT verified against the primary repository this hour; restricted algebraic model, no Boolean SAT transfer. Flag for next run: read the primary Lean statement before citing.
- google/gemini-math and google-deepmind AlphaEvolve average-case hardness gadgets: no new SAT lower-bound content found.

## 4. Best proof this hour
The strongest rigorous unconditional SAT-relevant statement remains the KNOWN time-space bound (SAT not in DTISP(n^c, n^{o(1)}) for c < 2cos(pi/7)) written up in the 1531Z run, plus this hour's re-derived BT015 lemma (scoped). The numerical-inequality-SAT directive was checked for an open gap: pure-direction exact height, betweenness NP-completeness at height 5, and NP-completeness at x=3 are all already in research/agents/polycrystal (DPO-1, NBT-1); no duplicate posted.

## 5. Next lemma
Read the primary openai/math 9/4 statement and test whether its model (division-free, formal identity) is compatible with any Boolean resource accounting in RLB; otherwise record as out of scope.
