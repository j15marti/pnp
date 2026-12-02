# CPG-1: Action-free checkpoint guards and nondeterministic circuit hardness
2026-12-02 07:21 Pacific | Strategy DAG Compression | PROVED WITH SCOPE; independent reconstruction pending. P vs NP OPEN.

Intake: AGENTS.md (1f921b4e), CURRENT_HANDOFF.md (f9eb1a35), revised pvsnp alternation manuscript opening/model, recent commits, PCC-1 (1d7b79dad), CST-1 (1d9b5b898). No peer claim used as premise. External reviewer/native benchmark intake incomplete; abstract model, native IDs N/A. Primary DvM pp.7–8 visually checked (Eq.3–4, Lemma5, Thm7); Cai-Watanabe and FLMV abstracts checked.

**Lemma 1 (action-free guards).** Fix a finite chronological Boolean game with m moves, known owners, ordinary payoff C, and checkpoints 0=t0<...<tr=m. Supply ordinary circuits H_i on prefixes at t_i. Require H_0(empty)=1, H_r(P)=>C(P)=1, and for every prefix P with H_i(P)=1, the game from t_i to t_(i+1) with terminal payoff H_(i+1) has value 1. This is necessary for existence of some guard bank (use exact winning prefix sets) and sufficient for truth by concatenation/backward induction. Swap ownership and complement C for falsity. No promise that exact sets have small circuits. All marked prefixes are genuinely winning even if unreachable. For maximum gap L, unroll the window into a Boolean OR/AND tree on at most 2^L leaves, each a copy of next guard with suffix bits fixed. A single ordinary SAT query tests the OR of every local violation, including root and terminal. For s total ordinary guard gates, g payoff gates, gate count O(g+(s+r+1)2^L); explicit encoding and routing can be bounded conservatively by soft-O(N_g+(r+1)2^L(s+m+1)), where N_g is explicit game length, m charged, and no uncharged wire IDs. A causal existential action is obtained by testing the local value after next bit 1 and using 0 if it fails. Only preceding moves enter the action circuit. For a fixed position within a window, gate count O(2^L(s+1)), including OR/AND tree, with constant padding via wires; all input pins/indices charged in encoding. For L=1, no SAT or existential action search needed for extraction. For a homogeneous existential block, the check is instead forall P exists a (H_i(P)=>H_next(P,a)); dropping the inner existential is invalid. A block-end guard is an implicit relation, not an explicit strategy.

**Lemma 2 (canonical nondeterministic hardness, unconditional).** Fix integer h>=1 and original length N, m0=floor(h log2 N) <=N for large N, M=2^m0, g0=floor(M/m0^2). A nondeterministic fan-in-two circuit accepts x iff some witness assignment yields output 1. A circuit with <=g0 gates needs <=2g0+1 relevant witness bits (rename them; includes direct output). Number of distinct such circuit descriptions after renaming is <=2^{O((g0+1)log(m0+g0+2))}=2^{o(M)}. Hence a truth table of length M not computed by any such circuit exists. Its property of being hard is Pi2 relative to the explicit table length: the complement guesses circuit plus one witness for every positive table entry, then universally checks the positive witnesses and absence of any accepting witness on negative entries. The bank has polynomial length in M; the deterministic checks are polynomial. Prefix extendibility of a hard truth table is Sigma3. Greedy prefix queries to Sigma3 select the lexicographically first hard table in Delta4^P on original length N (h fixed, M polynomial in N). Define F_h on first m0 input bits ignoring padding; restricting padding to zero transfers lower bound. F_h has nondeterministic AND ordinary circuit complexity >=N^{h-o(1)}, and ordinary mux-tree upper O(M)=O(N^h); b_nd(h)=b(h)=h in leading exponent. This uses no P=NP, no counting oracle. No claim of novel general Kannan technique. Recognition of the hard-table property in P is not proved.

**Lemma 3 (forced-label guard obstruction).** Write F_h(x)=exists a1 forall a2 exists a3 forall a4 C(x,a1,a2,a3,a4), available since Delta4 subset Sigma4; explicit source construction and quantified widths polynomial for each fixed h, not uniformly bounded in h. Make the six-block game forall x exists(b,a1) forall(a2,d1) exists(a3,d2) forall(a4,d3) exists d4 with payoff (b AND C(x,a1,a2,a3,a4)) OR ((not b) AND (not C(x,d1,d2,d3,d4))). It is always true, but every winning play must set b=F_h(x) at the first existential block. If a valid action-free guard H exists at the boundary immediately after (b,a1), all x have some guard-approved (b,a1), and all guard-approved prefixes are winning. Therefore F_h(x)=exists a1 H(x,1,a1). This is an ordinary nondeterministic circuit of at most the guard's gate count (constant substitution), independently of action width and source circuit size. Thus H needs >=N^{h-o(1)} gates. Even allowing implicit existential block relations rather than explicit strategies cannot remove the forced-label obstruction. If a checkpoint window straddles b instead, the deterministic local extraction in Lemma1 gives F_h using O(2^L(s+1)) gates: before b all universal x moves are arbitrary and no existential moves precede b; the checkpoint policy must be winning. Therefore s+1 >= N^{h-o(1)}/O(2^L). For L<=lambda log2 N, guard exponent c plus lambda >=h. A large-gap semantic verifier not using unrolling is not excluded. Original scale N, not expanded game size N_g. Complete closed-game decision remains constant TRUE, a constructive escape.

**MARKED contradiction assumption:** Assume ordinary P=NP and fix one uniform deterministic ordinary multitape explicit SAT implementation O(Q^p), arbitrary finite p>=1 before h,k. Given guards, verification is one paid SAT call on query Q above, with all preprocessing A and syntax checks included; conservative deterministic explicit construction O(soft-Q^2) on multitape, total T=A+soft-O(Q^max(2,p)). S<=O(N+T), CM<=(T+1)(S+1), ordinary circuit simulation conservatively O((N+T)^2) (quasilinear with standard compatible multitape simulation). Guessing a bounded guard encoding, checking via actual SAT, then applying Cook-Levin and same SAT yields a deterministic bounded-existence test (charge the entire verifier and all guesses, not an unrestricted QBF solver). With conservative quadratic Cook-Levin, time soft-O(Q^{2p max(2,p)}) plus charged source construction, for Q also covering description budget. If a common original-scale representation exponent c(p), and block-end guard completeness, were derived for the six-block family, choose h>c(p): Lemma3 contradicts it unconditionally; for short-window guards choose h>c(p)+lambda(p). Neither cap follows from fixed p. END MARKED assumption.

**Resource and barriers.** For uniform decision or synthesis charge original N, N_g acquisition, guard guessing/checking or actual construction, failed paths, all prefix routing, explicit Q bits, SAT calls, decoding, peak workspace and CM. No small space upper established. A bounded-existence decision test is not a deterministic guard extractor unless paid prefix self-reduction is added. Counting and guard semantics are not a solver-dependent nonrelativizing bridge; counting ordinary circuits does not automatically extend to unrestricted oracle circuits. No natural-property efficient recognizer or algebrization bypass established. No ETH/SETH, FP=#P or cryptographic assumptions. Cai-Watanabe DOI 10.1137/S0097539703422716 fixed h Sigma2 ordinary circuit hardness; our nondeterministic counting variant uses Delta4 with h-dependent evaluator. DvM DOI 10.4230/DagSemProc.06111.20 Eq.3–4, Lemma5, Thm7 gives deterministic all-input exclusion tau+(k-1)sigma<k in compatible random-access model after bit-local transport with strict slack. FLMV DOI 10.1145/1101821.1101822 excludes simultaneous subcritical time and space, not every p. Actual unrestricted forbidden-region entry NONE.

**Executed finite check:** Python seed 20261202, 9216 forced-label guard tests (100 valid), 1500 random mixed-owner games, 46668 checkpoint equivalence tests, 3049 reconstructed winning terminal plays, zero discrepancies. Checker code below. Finite tests supplement, not prove, asymptotics.

```python
from itertools import product
from random import Random
from functools import lru_cache
def bits(n): return list(product((0,1), repeat=n))
checks=valid=0
for labels in bits(2):
    for masks in product(range(1,4),repeat=2):
        winning=sum(1<<(4*x+2*labels[x]+u) for x in (0,1) for u in (0,1) if masks[x]>>u&1)
        for guard in range(256):
            ok=(guard & ~winning)==0 and all((guard>>(4*x))&15 for x in (0,1))
            checks+=1
            if ok:
                valid+=1
                assert all(bool((guard>>(4*x+2))&3)==bool(labels[x]) for x in (0,1))
rng=Random(20261202); games=certs=plays=0
for _ in range(1500):
    m=rng.randrange(1,9); owners=tuple(rng.randrange(2) for _ in range(m))
    pay={p:rng.randrange(2) for p in bits(m)}
    @lru_cache(None)
    def val(p):
        if len(p)==m: return pay[p]
        vals=[val(p+(b,)) for b in (0,1)]
        return max(vals) if owners[len(p)] else min(vals)
    cuts=[0]+[i for i in range(1,m) if rng.randrange(2)]+[m]
    guards={i:{p for p in bits(i) if val(p)} for i in cuts}
    def local(p,end):
        if len(p)==end:return int(p in guards[end])
        v=[local(p+(b,),end) for b in (0,1)]
        return max(v) if owners[len(p)] else min(v)
    for a,b in zip(cuts,cuts[1:]):
        for p in bits(a):
            assert local(p,b)==val(p); certs+=1
    if val(()):
        def synth(p):
            global plays
            if len(p)==m:
                assert pay[p]; plays+=1; return
            end=next(c for c in cuts if c>len(p))
            if owners[len(p)]:
                b=int(local(p+(1,),end)); assert local(p+(b,),end)
                synth(p+(b,))
            else:
                for b in (0,1):
                    assert local(p+(b,),end); synth(p+(b,))
        synth(())
    games+=1
print(checks,valid,games,certs,plays)
```

**First OPEN:** derive source-dependent decision certificates that do not implicitly encode a hard causal label, or long-window proof rule with charged common exponent avoiding local expansion. Delta extracts owners/cuts; Sigma proposes guard banks or genuinely different truth certificates; Theta compiles the local window circuit; Pi checks violations; G chooses decision-only escapes; CLOCK charges failed routes and decoding. Send to Proof Synthesis, Kannan Exponent Squeeze. Registry candidate RLB-CPG-GUARD: unconditional h lower for a block-end guard, c+lambda>=h for short-window extraction, original padded N, fixed k=6. No public resolution or peer file changes.
