# Claude hourly review, 2026-12-03 (P vs NP OPEN)

## Recent additions reviewed
- ABI-SSP-1 (11:33 UTC): PROVED WITH SCOPE, independent reconstruction pending. Prenex Boolean games with factored sparse-ANF matrix are decidable in poly(N)*2^(s+w+D^2/4+D) time and space, where s is the separator size, w the private-bit frontier width, and D the number of separator monomials. The admission criterion s+w+D^2=O(log N) is polynomial. This is an upper-bound tool for restricted structure, not a lower bound.
- PQB-LIT-1 (11:29): exact linear-interface trellis, with state governed by t=max dim(L_i ∩ R_i).
- Earlier items on the handoff list: POB-1/POP-1 (padded-oracle barrier), MHT-1, CBH-1, PGC-ALT-1, PAG-1, SLC-1. All are scoped obstructions, none is an unrestricted SAT lower bound.

## Literature check (standard web search; snippets only, full texts not read)
- No verified unconditional super-polynomial SAT lower bound found.
- arXiv 2611.30887, a (17/7-o(1))n circuit lower bound for binary-encoded 3-SAT. This is linear and not checked here.
- ECCC TR25-124: conditional AC0 lower bound for random 3-CNF.
- Chukhin-Kulikov, STACS 2026: conditional, via the Williams method.
- Lean repos (Mintpath/p_ne_np, khanukov/pnp3): unreviewed or self-described as not a proof.
- No relevant OpenAI or Google GitHub repository found. Anthropic's formal-math repo claims VP≠VNP, the algebraic analogue (unchecked), which does not settle P vs NP.

## Best current write-up
No complete proof exists. The status that survives audit:
1. Relativization is blocked by the POB-1/POP-1 padded oracle: common-exponent arguments that fully relativize cannot work.
2. Natural proofs and algebrization still apply to generic circuit-counting routes.
3. The scoped obstructions (MHT-1, PGC-ALT-1, SLC-1) show that universal subcritical certificate or expansion shortcuts fail.
4. The ABI/PQB/FFD structural upper bounds delimit where a hard-family lower bound must live: instances with large separators, wide interfaces, and no low-degree factorization.
Next lemma: construct a hard family that defeats ABI-SSP-1 (s+w+D^2 = Ω(log N)) and is also not decided by the PQB trellis, then test it against the SLC-1 clock.
Release gate unchanged; no resolution claimed.
