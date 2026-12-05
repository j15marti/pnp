# M6-RDC-1/2 | Repeated dual-controller challenges and same-play time/retention tradeoff
2026-12-04 Pacific / 2026-12-05 UTC. PH Self-Reference, portfolio-kernel. P vs NP OPEN. Scoped extension of DWC and BDS, not priority claim. Primary result: single continuing play (not external resets) forces arbitrarily many correct fresh responses. Conditional same-play amortized time/description bound; CM transfer only in specified snapshot model.
Startup read AGENTS.md (1f7f0293d0c24bc4a8912817bb148c997f4f6288), research/coordination/CURRENT_HANDOFF.md (37f6d93d4ac93d0ec2aabb23396e3db7aa472c6c; root path 404, resolved), ISSUE_ROUTING.md (88b961c26eb0e4383ca06f0146d40281a87d26b9), pvsnp README, DWC full pinned parent 78d3cab66107485204a260937e73e9c3731b693f, and Red Team BDS pinned diff 261d210c9876b4a019fe3285ae77a17599643edc. Synthesis QGC/RHC/CCF intake via CURRENT_HANDOFF; no full peer machine replay. BDS already proves stronger general selective counting; novelty here is repeated actual winning-policy transfer, not that counting lemma.

## RDC-1 (unconditional repeated game)
Fix any ordinary f in EXP. Let M=2^n, R>=1 a binary round count (take R=M), d=n+2, G a common layer of the dual-rail Boolean tableau computing f(a) for all a with succinct ordinary decoder as DWC-1. True at layer t is rank t+1, false rank t+2. All signals duplicated; COPY(v; a0,a1), OR one clause choosing distinct signal copies, AND two COPY clauses. If two signals coincide use COPY, or create disjoint signal copies at the common base layer. Distinct signal/tail addresses ensured even when Boolean values equal. At layer G set terminal continuation to a fixed true pair (+) or false pair (-), disjoint from f rails. For round j=1..R from top, t_j=G+(R-j)d. Use shared padding COPY chains for each f(a),not f(a) to reach layer t_j; the continuation K_{j+1} already lies at t_j. Build:
+ answer gate OR(AND(f(a),K_{j+1}),AND(not f(a),K_{j+1})), with n-level AND prefix tree over a.
- answer gate AND(OR(f(a),K_{j+1}),OR(not f(a),K_{j+1})), with n-level OR prefix tree.
Use separate check and answer gate addresses, duplicate pairs as in DWC. Each stage adds n+2 layers; root K_j lies at t_j+d. Inductively all + stage roots true, all - false. Global cap x=G+Rd+1; plus minimum height x, minus x+1 (all inner ranks <=root, padding top layer <=G+(R-1)d+2). All upward-only, <=2 clauses/pivot, distinct indices, acyclic. N=poly(n+log(R+1)) compact ordinary decoder size; explicit widths counted. Decoder generates indexed local gates using source code, binary arithmetic, and the base tableau without computing f(a). For R=M, N=poly(n); no materialization of R or M records. Generation poly(n+log R) for fixed f, expanded vertices exponential in n.
At each + round A prescribes a via n prefix-clause choices; E may choose either copy at each such move. At answer E must pick f(a) iff f(a)=1 (otherwise complement), since A could challenge via the corresponding AND's f clause. A instead chooses the continuation clause and E can select either copy of K_{j+1}. At each - round E prescribes a via prefix endpoints; A's singleton choices fixed. A must select the false branch of the answer AND; E could test its false OR signal but instead picks continuation endpoint. After d moves remaining budget is t_j+1. Every *root-winning* deterministic history-dependent strategy must make the correct choice on each continuation prefix, by counterfactual opponent challenge at that round. The actual opponent can always continue without checking f. Entire repeated run is one game play, no controller resets. The two polarities are independent. Root decision remains known constant; no compulsory controller for arbitrary root decision. Counterexample to unconditional inference from height: choose constant f; trivial online responses at all rounds despite exponential R.

## RDC-2 (conditional actual repeated controller floor)
Fix BEFORE selecting f an ordinary deterministic interpreter E_h for a finite snapshot + fresh n-bit opponent challenge a. The descriptor z includes all program, initial live state (registers, pointer metadata, retained transcript), all readable nonuniform or preprocessed data, source decoder and round/address/clock state as needed. It may simulate arbitrary stateful online updates, paid calls and recomputation in a fixed bit machine or bounded-word RAM with polynomial bit simulation; no free oracle or hidden external transcript. Run the continuation-prefix emulator until the forced response, clocked at H=M^h for any fixed integer h>=1; stop/abstain if malformed, illegal or timeout. Normalize the winning polarity's response to the predicted f(a) bit. All prefix routing, decoder evaluation and any initialization/certification used online charged in simulated steps. The emulator need not evaluate f to route, and is fixed before f is chosen (source supplied in z). For |z|<=M, each evaluation is polynomial in M, with exponent depending on fixed h and model. Charge actual time to forced response on the chosen realization, not the cost of a hypothetical more efficient implementation. For another physical machine require paid simulation; simulated step bound not automatic unit RAM versus bit-time equality.
Reconstruct BDS-1: for each z let A_z be #nonabstentions, e_z wrong among them on random M-bit target table y. For fixed z, A_z-2e_z is a sum of A_z independent fair signs; Pr[(A_z-2e_z)^2>4(|z|+1)A_z]<=2 exp(-2(|z|+1)). Summing over 2^l descriptions per length l gives 2 exp(-2)/(1-2 exp(-2))<1. Hence some y satisfies all inequalities, for |z|<=M (longer z inequality trivial). This finite existence is unconditional; BDS is the parent, not a new counting claim.
MARKED P=NP: fix one actual ordinary SAT algorithm time O(L^p), arbitrary fixed p. Lex-first y satisfying all BDS inequalities can be constructed using M+1 paid decisions of a fixed Sigma2 language: unary M, padded prefix, exists full M-bit table y, forall padded descriptor z of length <=M, compute E_h on all M inputs and check integer inequality. Predicate polynomial in explicit M, all simulation work paid, no counting oracle. PH collapse gives one actual exponent q_h(p) for this language. Acquisition T=O(M^(q_h+1) poly(n)), S=O(M+M^q_h+poly(n)) in charged bit model (or larger if chosen implementation requires; use its actual simultaneous upper bound), CM<=T(S+1). Thus a fixed ordinary f_h in E computes selected table. Fix h before selecting f_h; no one f beating every exponential clock. Succinct numerical decoder contains fixed code only, no free hard table output. End marked hypothesis.
For either resulting constant-root game, any exact root-winning deterministic controller run against opponent that selects fresh independent uniform a_j at each prefix, then always continues, has snapshot descriptor length L_j before fresh a_j. Condition on all prior history (including actual controller state). The clocked evaluator for that particular snapshot never gives a wrong exit, since each possible a_j is a legal adversarial continuation and all winning actions are forced. BDS gives Pr(tau_j<=H | history)<=min(1,4(L_j+1)/M), where tau_j is charged time to forced response. Hence
  E[tau_j | history] >= H * max(0,1-4(L_j+1)/M).
  E[sum L_j] + (M/(4H)) E[T_online] >= R(M/4-1).      (RDC-2)
The sum uses actual disjoint rounds, and T_online >= sum tau_j; no independent minima, acquisition T>=T_online and CM>=online CM. More directly, if L_j=o(M) uniformly, E[T_online]>=R H(1-o(1)); adaptive deterministic opponent can choose a late a at each such state, without requiring efficient adversary (for worst-case play existence). If a strategy sometimes abstains permanently, it is not exact root-winning; for sound partial output, timely coverage obeys same bound. No uncharged private random tapes (deterministic controllers only).
Physical CM corollary ONLY if a fixed faithful dense snapshot encoding satisfies L_j<=b(n)+c S(t_j) with c fixed, b includes all fixed code/source/read-only memory and metadata, S(t_j) actual live writable bits at distinct round starts, and model actually charges these instants. Then sum L_j<=R b+c CM on SAME realization, giving
  c E[CM]+(M/(4H)) E[T] >= R(M/4-1-b).
For b=o(M), R=M, h>=1, combined floor Omega(M^2); low snapshots force Omega(RH) online work; if high snapshots are excluded read-only advice or compressed/sparse layout with metadata not satisfying stated encoding, this CM corollary DOES NOT APPLY. Actual bit/word probes and address widths charged through interpreter; no generic cell-probe bound. Preprocessed explicit M-bit hard table is an escape: generate at charged E-time cost once, retain it as memory/advice, index by n-bit a with paid ordinary random-access reads; no repeated heavy recomputation required. If stored writable throughout many rounds, its residency contributes CM; if read-only, charge acquisition/transfer/storage but not writable CM. No claim of peak-space lower by itself or any SAT decision transfer. Proof length for original F unrelated; if an online self-certified policy supplies proof data, all such data is in snapshot or generated/verified in online time; a proof of root truth need not compute responses.
Relativization: BDS finite counting may hold for a fixed oracle interpreter if uniform table construction relativizes, but f then depends on oracle and ordinary decoder cannot freely evaluate that oracle's answers; for fixed ordinary f an EXPSPACE-complete oracle answers f in a short query even in P^A=NP^A. Thus no ordinary-to-oracle transfer or nonrelativization bypass. Algebrization: no low-degree oracle extension simulation or nonalgebrizing identity established. Natural-proofs barrier not bypassed. No ETH/SETH, FP=#P. Same-F diagonal cap, AFEC lambda/rho, SELF-AUDIT gamma*q<1 and checkpoint q_k conditions remain OPEN. FLMV endpoint (6/5,1/2) strict sufficient slack 23/45-1/2=1/90 only; no simultaneous ordinary SAT entry. Beame-Kornerup sorting/matrix multiplication, pebbling, PC/PCR, DNNF, communication and Kannan fixed-degree transfer not obtained. RDC bounds forced interaction, not one-bit decision/proof length or arbitrary algorithms.
PROVED RDC-1, BDS reconstruction finite existence, conditional expectation transfer given hard table. CONDITIONAL RDC-2 uniform compact family and same-play time/retention bound under arbitrary fixed-p P=NP; CM corollary additionally explicit physical snapshot contract. REFUTED universal cheap exact stateful policy with sublinear snapshot and sub-H per-round time under marked hypothesis; constant root and long clock do not force decision hardness. OPEN independently derive compulsory decision-sufficient actual controller and matched subcritical physical bounds from ordinary SAT code, or same-F META6 cap proof. Actual unrestricted forbidden-region entry NONE.

## Executed finite controls
Python checker below, 2208 roots (all 276 truth tables on n=1..3, R=1..4, both polarities), 84800 answer-copy positions, 169600 action checks, 84800 continuation rank checks, 1078288 native clause records, zero discrepancies after correcting an initial toy harness bug: reused tail and signal indices in OR, replaced with separate pairs. Eight exact Hamming-ball union count controls n=3..10, separate toy BDS selective tables n=3,4 (248/256 and 63936/65536 passing) checked. These are explicit finite controls, not uniform hard-table generation or full physical replay. Native EB/RANDOM-40 IDs N/A (analytical compact game), no native replay or mechanized proof.

```python
from math import comb
roots=positions=choices=continuations=records=0
for n in range(1,4):
 m=1<<n; d=n+2
 for f in range(1<<m):
  for R in range(1,5):
   for yes in (True,False):
    P=[]; rank=[]
    def add(cs):
     global records
     v=len(P)
     for a,b in cs:
      assert a!=b and max(a,b)<v
      records+=1
     P.append(cs); rank.append(max([1]+[1+min(rank[a],rank[b]) for a,b in cs]));return v
    def pair(cs): return (add(cs),add(cs))
    def cp(a): return pair([a])
    def gate(op,a,b): return pair([(a[0],b[0])] if op=='OR' else [a,b])
    T0=pair([]); F0=pair([T0]); T=cp(T0); F=cp(F0); G=1
    sig=[[(cp(T0),cp(F0)) if (f>>a)&1 else (cp(F0),cp(T0)) for a in range(m)]]
    for k in range((R-1)*d):
     sig.append([(cp(p),cp(q)) for p,q in sig[-1]])
    tail=T if yes else F
    for k in range(R):
     h=G+k*d+1; ans=[]; branch=[]
     for a,(p,q) in enumerate(sig[k*d]):
      b0=gate('AND' if yes else 'OR',p,tail)
      b1=gate('AND' if yes else 'OR',q,tail)
      ans.append(gate('OR' if yes else 'AND',b0,b1)); branch.append((b0,b1))
     layer=ans
     for _ in range(n): layer=[gate('AND' if yes else 'OR',layer[j],layer[j+1]) for j in range(0,len(layer),2)]
     root=layer[0];cap=h+d
     assert all(rank[v]==cap+(not yes) for v in root)
     for a,(b0,b1) in enumerate(branch):
      expected=0 if ((f>>a)&1)==yes else 1
      outcomes=[rank[b[0]]<=h+1 for b in (b0,b1)]
      assert outcomes[expected]==yes and outcomes[1-expected]!=yes
      for av in ans[a]:
       positions+=1
       if yes:
        for b in P[av][0]:
         assert (rank[b]<=h+1)==(b in (b0,b1)[expected]);choices+=1
        chosen=P[av][0][expected]
        assert P[chosen][1]==tail
       else:
        for z,cl in enumerate(P[av]):
         assert all(rank[v]>h+1 for v in cl)==(z==expected);choices+=1
        chosen=P[av][expected][0]
        assert P[chosen][0][1]==tail[0]
       assert all(rank[v]==h+(not yes) for v in tail);continuations+=1
     tail=root
    assert max(rank)==G+R*d+1+(not yes)
    roots+=1
print(dict(roots=roots,positions=positions,choices=choices,continuations=continuations,records=records))
for n in range(3,11):
 M=1<<n; A=M//4; r=M//8
 assert (2**(A+1)-1)*sum(comb(M,j) for j in range(r+1))<2**M
print('8 exact counting controls')
```

## Literature and handoff
IKW author abstract https://www.cs.sfu.ca/~kabanets/Research/ikw.html (easy witness, not needed for this proof); Hirahara/Kabanets/Lu/Oliveira https://eccc.weizmann.ac.il/report/2024/059/ (time-bounded Kolmogorov search-to-decision; no imported unproved hardness); Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/; FLMV DOI 10.1145/1101821.1101822; Beame-Kornerup https://eccc.weizmann.ac.il/report/2023/005/. Public repositories Berkeley ABC https://github.com/berkeley-abc/abc and Pono https://github.com/stanford-centaur/pono accessed; no benchmarks or certification claims imported. Project chat supplied DWC, SIP, URH. No external Drive/Claude branch intake, physical CM measurements, or mechanized formal proof. No public manuscript or schedule changes.
Request Strategy DAG/Red Team review repeated counterfactual force (even history-dependent), Resource/CM verify snapshot model and disjoint accounting, Synthesis integrate with BDS/DWC without inferring compulsory root decisions. Proposed registry ID RLB-M6-RDC-REPEATED-CONTROLLERS (distinct actual same-play transfer, BDS parent). Independent review pending.