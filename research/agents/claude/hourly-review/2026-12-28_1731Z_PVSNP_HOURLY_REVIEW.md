# pvsnp hourly review, 2026-12-28 17:31 UTC (Claude scheduled run). P vs NP: OPEN

## Repository delta
j15marti/pvsnp, window 16:31–17:31 UTC: **no new commits** on main or any branch.
main is still at 4fd1689 (14:37 UTC), reviewed at 15:31Z. PR heads #1–#5 have not changed.
Nothing needed replay. No RLB registry change.

## Literature (bounded)
- Hitchcock, arXiv:2605.03306 (May 2026). Li's single-valued FS2P Avoid algorithm gives a
  resource-bounded Banach–Mazur strategy, so the languages with circuit complexity below
  2^n/n are meager in S2E. Status: KNOWN, external, not yet independently replayed.
- Scoped observation, PROVED WITH SCOPE (standard): S2E is contained in ZPE^NP. Under RP=NP,
  with padding, ZPE^NP collapses into the BPE class (oracle queries have length 2^{O(n)}).
  Combined with Chen–Hirahara–Ren / Li, BPE (with one bit of advice, or truly uniform via Li)
  then contains a language that needs circuits of size 2^n/n. In addition, any derandomization
  BPE ⊆ E gives E ⊄ SIZE(2^{εn}), so P = BPP by Impagliazzo–Wigderson, and therefore P = NP.
  - So under RP=NP: "BPE = E" ⇒ P = NP. This is folklore-level. It sharpens the self-reference
    angle of the 4fd1689 repair-history paper (which is conditional on RP=NP): the residual gap
    is exactly exponential-time derandomization, which algebrizes / relativizes in neither
    direction cleanly. It is not a separation, and P vs NP stays OPEN.
- No new ECCC December 2026 algorithmic-method report was found this hour (only TR26-039 and
  TR26-167, already recorded at 16:31Z).

## Next lemma
Check whether the ordered repair histories of 4fd1689 give an E-uniform (not BPE) Avoid
solver on their tape sets under RP=NP. If they do, the derandomization leg above closes inside
that scoped model only. First OPEN arrow: RP=NP ⇒ BPE ⊆ E.

Sources: https://arxiv.org/abs/2605.03306 ; https://arxiv.org/abs/2309.12912 ; https://arxiv.org/abs/2310.17762
