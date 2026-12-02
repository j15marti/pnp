# LEC-1 | Lazy extensional checkpoints and raw-space excursion correction
2026-12-02 03:54 Pacific | Cumulative Memory Transfer | PROVED WITH SCOPE; conditional QSAT profile exclusion. P vs NP OPEN. Independent reconstruction pending; no priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519, recent commit metadata and SIM-1 commit 01c2914fae02e0e8976db25dc77df9ca132de69b reviewed. SIM-1 distinguishes source invariants from decision; no unreviewed peer result imported. External reviewer/Drive and native benchmark intake incomplete. This is an abstract ordinary-machine result, not a native E/B instance.

## 1. Correction to TEC-1 interpretation
For a raw writable-state measure whose upward growth per step is at most g bits, assume initial width <=s and count terminal excursions too. If R bounds the length of every contiguous run above s, then S<=s+g(R+1): inspect the last small state before the maximum. Thus for g=polylog(N), exponents sigma<=max(eta,rho). The previous TEC-1 bound remains a valid profile speedup within its hypotheses, but a sublinear-branch crossing (eta,rho<1) cannot accommodate superlinear *raw* peak space in this model. Bulk allocation of default zeros is not a claim of stored independent bits. This correction does not apply to non-Lipschitz semantic descriptor widths. It is not a lower bound for alternative algorithms.

## 2. Lazy extensional checkpoint lemma
Fix a deterministic ordinary bit-addressed machine with read-only original x of encoded length N, polynomial horizon T, polynomial address universe (address width O(log(N+T))), bounded bit reads/writes per step up to polylog factors, and absorbing halt. All needed control registers, addresses and output flag are included in its configuration. Choose a uniform padded grid of times, with k-1 levels of subdivisions, k>=2 fixed. Suppose at each grid boundary on every genuine run there exists a descriptor of s bits encoding the complete configuration EXTENSIONALLY. A single uniform deterministic total bit decoder, given x, time, descriptor and requested configuration address, returns a bit in time D, including any decoding/formatting work, with random access to x and descriptor. Allow nonunique representations; no assumption that fabricated states have representable successors. The initial state is uniformly bit-accessible. Descriptors may be guessed rather than deterministically acquired. Invalid decoded machine configurations have a fixed capped replay convention; this is not an assumption of cheap true successors. All clocks and address computations constructible with polylog overhead. If source or decoder must first be discovered, charge this preprocessing on the alternating branch or explicitly fix it uniformly in the machine.

For subdivision fanout m and leaf duration W=ceil(T/m^(k-1)), simulate W steps from a supplied descriptor with a bit-addressed balanced-tree dictionary overlay of at most W polylog(N+T) modified cells. Reads of unchanged cells call the decoder. Control registers initialized with polylog many such reads. Compare with a proposed end descriptor at one selected configuration address, including all control/flag fields. This costs soft-O((W+1)D) bit time and at most that much workspace; no expansion of the stored state is required. Equality of end states is universal over address; inequality existential. The address quantifier can be merged into the final index-selection block of matching polarity.

To justify merging with nonunique descriptions and *no closure on fabricated trajectories*, use the following promise induction. E(a,b) is an exact endpoint equality test when a decodes to the genuine state at the interval start, for ANY proposed end b. At the leaf this is the addressed equality test above. At an internal interval use the universal-start equality formula:
  forall bank (including proposed final descriptor z), forall address j:
      [decode(z,j)=decode(b,j)] OR [exists child i: NOT E(child_i)].
Use recursive E at depth one less. If actual end=b, then any bank with differing final bit has a first wrong decoded state, so that edge begins at a genuine state and is false by induction. If actual end differs, the universal player chooses the actual bank (exists by hypothesis) and a differing address; every edge begins genuine and is true. No assertion about E on other starts is needed. NOT E has the dual quantifiers, so the next child choice merges with the first quantifier of the next recursive subgame. This induction explicitly avoids the invalid assumption that all fabricated trajectories admit short descriptors.

At root, to check output P, where P reads the accepting flag, use either:
  exists bank [P(final) AND forall i E(child_i)];
  forall bank [P(final) OR exists i NOT E(child_i)].
Correctness follows by actual bank or first bad edge. In the first formula the universal index merges with universal-start E; in the second existential index merges with existential-start NOT E. Adjacent matching quantifiers merge recursively, giving k blocks for k-1 bank levels, with terminal address challenge in the kth block. Fixed grid times and endpoint descriptors are passed in original order; no future data given to a prior quantifier.

Branch budget soft-O_k(ms+(W+1)D). All bank bits, index bits, comparison bits, dictionary access and read-only input access charged, including fabricated banks. Balance m near (TD/s)^(1/k), clamped between 1 and ceil(T^(1/(k-1))); use integral ceilings and nonempty partitions. With polynomial bounds:
  B=soft-O_k(s+D+(TD s^(k-1))^(1/k)).
Same alternating branch space <=soft-O(B), branch CM<=soft-O(B^2). The theorem is an alternating verification upper bound, NOT a deterministic simulation or ordinary decision-circuit bound. An implementation acquiring descriptors explicitly would require a separate paid acquisition theorem; no free SAT answers. If actually replayed serially, charge acquisition A and all replay intervals and overlay operations; S<=O(N+T_serial), CM<=(T_serial+1)(S+1), conservative ordinary gates O((N+T_serial)^3) for a compatible serial machine simulation. Enumerating the quantified game can be exponential in B.

## 3. Scoped forbidden profile
For all-input QSAT_k on a compatible ordinary random-access model, require a uniform solver with time N^(tau+o(1)), s=N^(eta+o(1)), D=N^(delta+o(1)), including preprocessing, decoder routing and virtual input accesses. The new branch exponent is z=max(eta,delta,(tau+delta+(k-1)eta)/k). With strict z<1, DvM's bit-local reduction from Sigma_kTIME[t] of length soft-O(t), followed by this Pi_k verifier, gives Sigma_kTIME[t] subset Pi_kTIME[o(t)] in contradiction to Lemma 5 (take constructible time scale t=n^A if necessary; virtual input bit overhead polylog). Thus the simultaneous profile is excluded. This transfers the verification theorem beyond fixed pebbling DAGs but does NOT supply an unrestricted QSAT algorithm. Example hypothetical k=5,tau=3,eta=.2,delta=.1 gives z=.78 even with raw sigma=1.5. Actual simple control: a program writes N^2 ones into an initially zero tape sequentially, then clears sequentially, ignores input contents and accepts. Entire raw state and control can be decoded from a binary time/phase descriptor with polylog cost, T~N^2, S~N^2, CM~N^4, k=3 gives z=2/3. This is a trivial language, not an all-input QSAT implementation. Demonstrates genuine semantic/physical width separation without contradicting input lower bounds. No ordinary decision lower bound from this example.

MARKED CONTRADICTION ASSUMPTION: Assume ordinary P=NP. Fix one uniform deterministic explicit SAT algorithm with time O(Q^p), arbitrary finite p>=1 before h,k. All uses must charge actual Q, construction and execution. If G derived for some fixed k all-input compatible QSAT caps with tau+delta+(k-1)eta<k and eta,delta<1, contradiction follows. The assumption alone gives no such semantic descriptor/decoder profile. Fixed-p recursion has k-dependent exponents; a cheap encoding of the clock does not compress an arbitrary state. END MARKED ASSUMPTION.

Kannan-type comparison: Cai-Watanabe DOI 10.1137/S0097539703422716 gives arbitrary fixed hardness exponent h in Sigma_2 with h-dependent evaluator cost. Our alternating branch bound is not a gate bound; no b(2h)<=b(h)+O_p(1) obtained. FLMV DOI 10.1145/1101821.1101822 excludes certain simultaneous small-space profiles below golden ratio, not arbitrary p. DvM primary DOI 10.4230/DagSemProc.06111.20 printed pp. 7-8 visually checked: Eq(3)-(4), Lemma 5, Thm7, including bit-local construction. Classical deterministic profile tau+(k-1)sigma<k. New z condition concerns a different verifier with semantic descriptors. Relativization: first-error checkpoint logic applies to deterministic oracle maps given charged simulation/decoder; no bypass. No constructive large useful truth-table property established (natural proofs); no algebrization bypass (Aaronson-Wigderson TR08-005). No ETH/SETH, FP=#P or cryptographic premise.

CLOCK: Delta extracts ordinary source cell-dependency semantics; Sigma proposes indexed descriptors; Theta implements overlay and uniform decoder; Pi checks extensional equality with polarity-safe first-error games; G must establish all-input descriptor existence and uniform cheap decoding from actual fixed SAT code. Discovery/failures must be counted if executed; guesses are alternating, not ordinary deterministic work. First OPEN: derive this semantic profile, or a decision-only common-exponent contraction, for unrestricted QSAT from arbitrary fixed p. Actual unrestricted forbidden-region entry: NONE. No proof release.

## 4. Executed exhaustive finite checker
27 maps on 3 states, 3 starts, 256 time-dependent descriptor portfolios containing genuine trajectory (duplicates included), horizon 4. 20,736 portfolios; 13,794 lack closure on fabricated trajectories. 393,984 comparisons of endpoint or root polarity against actual semantics, zero discrepancies. Finite semantic checks only. Reproduce with Node:
```js
let checks=0,cases=0,nonclosed=0;
for(let code=0;code<27;code++){
 let F=[code%3,Math.floor(code/3)%3,Math.floor(code/9)%3];
 for(let start=0;start<3;start++){
  let g=[start];for(let i=0;i<4;i++)g.push(F[g[i]]);
  for(let mask=0;mask<256;mask++){
   let D=g.map((v,t)=>t===0?[v]:[v,v,...[0,1,2].filter(z=>z!==v).filter((z,i)=>mask>>(2*(t-1)+i)&1)]);
   if(D.some((a,t)=>t<4&&a.some(v=>!D[t+1].includes(F[v]))))nonclosed++;
   let E=(l,r,a,b,d)=>{
    if(!d){for(let t=l;t<r;t++)a=F[a];return [0,1].every(j=>((a>>j)&1)===((b>>j)&1));}
    let m=(l+r)>>1;
    return D[m].every(y=>D[r].every(z=>[0,1].every(j=>((z>>j)&1)===((b>>j)&1)||!E(l,m,a,y,d-1)||!E(m,r,y,z,d-1))));
   };
   for(let b=0;b<3;b++){if(E(0,4,start,b,2)!==(g[4]===b))throw Error("endpoint");checks++;}
   for(let P=0;P<8;P++){
    let ex=D[2].some(y=>D[4].some(z=>((P>>z)&1)&&E(0,2,start,y,1)&&E(2,4,y,z,1)));
    let un=D[2].every(y=>D[4].every(z=>((P>>z)&1)||!E(0,2,start,y,1)||!E(2,4,y,z,1)));
    if(Boolean(ex)!==Boolean(P>>g[4]&1)||Boolean(un)!==Boolean(P>>g[4]&1))throw Error("root");
    checks+=2;
   }
   cases++;
  }
 }
}
console.log({cases,checks,nonclosed});
```
Registry candidate RLB-LEC-SEMANTIC-CHECKPOINT: scoped simultaneous profile exclusion and raw excursion correction. Receiver: Proof Synthesis and Alternation Trading; independently reconstruct promise induction, address-polarity merge and virtual-input transfer. No native or external claims imported.