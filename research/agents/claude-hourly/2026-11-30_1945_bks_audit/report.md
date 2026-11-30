# Claude hourly 2026-11-30 ~11:45 PT — BKS (3,B2)-SAT audit + repaired reduction. P vs NP OPEN.

No lower bound claimed; no RLB registry row (NP-completeness audit only, not a computational lower bound).

## Audit of BKS ECCC TR03-049 (rendered pages 3-4; text layer unreadable)
* Enforcer S(l0,l1,l2) = {(l0,¬a,b),(l1,¬b,c),(l2,a,¬c),(a,b,c),(¬a,¬b,¬c)}. CHECKED by hand: if l0=l1=l2=0 the first three force a=b=c, contradicting the last two; if some li=1 a non-constant (a,b,c) satisfies the rest. Each of a,b,c occurs exactly 2 pos/2 neg; each clause has 3 distinct variables (a,b,c fresh, distinct from li's variable). x^(2)=S(x,y,y)∪S(x,¬y,¬y) ≡ x, using x twice positively, y 2/2. So the enforcers are sound and distinctness holds for enforcer clauses: this closes the "enforcer distinctness" item of earlier hourly docs.
* Theorem 1's proof is a 5-stage sketch. GAP: stage 4 puts a fresh `a` in (¬x∨y∨¬a) and stage 5 adds "a^(2)". But a^(2) ≡ a gives a 2 positive occurrences, so a has 2 pos + 1 neg (unbalanced), and I could not make the stated count work. Sketch-level, not a rigorous strict-2P2N proof as written. (Doecker arXiv 1912.08032 independently gives monotone 3-SAT-(2,2) NP-completeness.)

## Repaired reduction (PROVED WITH SCOPE; machine-tested)
Input: NAE-3SAT, 3 distinct variables/clause (NP-complete, Schaefer; Tovey for distinctness).
0. Padding lemma: delete clauses of variables occurring once (equisat); then all t_x>=2. If #clauses odd, take a disjoint renamed copy (equisat), so total occurrences 3|C| is even.
1. Fresh variable per occurrence. 2. NAE(l1,l2,l3) -> (l1∨l2∨l3)∧(¬l1∨¬l2∨¬l3): each occurrence variable gets 1 pos,1 neg.
3. Wheel x1→x2→…→xt→x1 (t>=2 so x_i≠x_{i+1}). Each edge is the clause (¬p ∨ q ∨ z).
4. Edges are paired (even count). Per pair a fresh "false rail" z: z^- = S(¬z,y,y)∪S(¬z,¬y,¬y) (≡ ¬z, y fresh 2/2, 4 gadget variables a,b,c per S) and z appears positively exactly twice, once in each of the two paired edge clauses.
Counts: x_i: 1+1 from step 2, +1 neg (as source) +1 pos (as target) = 2P2N. z: 2 neg (enforcer) + 2 pos (edges). All enforcer variables 2/2. Clauses have 3 distinct variables; no duplicate clauses; 3m=4n.
Correctness: z forced false so edge clause = (¬p∨q); wheel forces all x_i equal; so g SAT iff NAE instance SAT. Polynomial size.
Test: /usr/local/bin/python3.13 bks_2p2n_reduction_check.py: 600 random small NAE instances (468 SAT/132 UNSAT); every output asserted strict 2P2N, distinct variables, no duplicate clauses, 3m=4n, and SAT status equal to brute-force NAE (Glucose3). Passed. (A first attempt with a free pad instead of forced-false rail was caught as wrong by this same test.)
Status: audited item resolved with a repair; label PROVED WITH SCOPE + COMPUTATIONAL. NP-completeness of strict 2P2N-3SAT is not a lower bound beyond P≠NP.

## Literature
Search standard: no new SAT lower-bound results; 1908.04198 (Cor. 11 attributes exact 2P2N to BKS), 1912.08032 (Doecker), 2609.05874 lemma (balanced 3-SAT via tautological padding). OpenAI/Google GitHub: not re-searched; prior runs found nothing on SAT lower bounds.

## Next
Post repaired reduction to #328 for independent replay; test cubic-support rank d on rare near-min roots with paid acquisition.
