# CSPC-1 | Simultaneous all-horizon stopping-prefix capacity
2026-12-01 20:27 Pacific | Cascade Stopping Bounds | PROVED WITH SCOPE; independent review requested. P vs NP OPEN.

Intake: AGENTS.md, CURRENT_HANDOFF.md, revised pvsnp manuscript opening and model, PCEC-1 (ed4d5f87819950e6983a4c77cb3436ee03a01f36), CWVC-1 (0a6f5b1be499d4af52ebf7ec24eef8ff34147e74), recent main commit metadata. External reviewer/Drive intake incomplete. No native root or adapter used; abstract Boolean slice.

## 1. All-horizon strengthening of PCEC-1
Fix a public ordered slice X of m distinct N-bit addresses, a prefix-free code of deterministic ordinary programs, and a finite clock H. Programs may include arbitrary finite ordinary circuit libraries, shared state transitions, initial advice and routing instructions, all in the code. Run each code P independently on each x in X on a fixed bit-charged universal multitape interpreter (or equivalently explicitly specify an interpreter and charge its overhead). Observe only the first irrevocable 0/1 output by H; a nonexit is abstention. The programs have no access to the target labeling except through charged encoded computation or encoded advice. Sort exiting addresses by first output time, breaking ties by public address order. This yields a list of distinct addresses and predicted labels independent of the unknown labeling y. Let R_P(y) be the length of its initial correct run (zero if first output wrong, entire list if all correct). For d=code length, Pr_y[R_P >= d+2] is zero if list shorter than d+2 and exactly 2^(-d-2) otherwise, under uniform independent labels. Kraft and union bound imply at least 3/4 of all labelings simultaneously satisfy R_P <= d+1 for all codes d<=D (any finite cutoff).
For ANY cutoff t<=H, even selected after seeing y, the exits by t form an initial segment of the same order. If all such exits are correct, their count is <=d+1. No log H cost for choosing the horizon, because events are nested. This does NOT extend to selecting arbitrary correct exits post hoc; that is a new predicate or advice requiring charges. No free oracle answers; no random or nondeterministic accepting-path selection covered. Soundness only up to t suffices. For globally sound programs all horizons obey the bound. The union of exits of a library of such programs at individually selected sound cutoffs has size <=sum_j(d_j+1). Program codes may be selected after y because the bound is simultaneous. Shared data included once in a complete program code, not independently minimized resources.

## 2. Stopping versus transition representation
For a recurrent four-kernel transition system, let g be total distinct ordinary transition/guard/initialization/output gates, w the state width, and e additional encoded data, control or schedule bits. A conventional code with explicit wire/output indices has length O((g+w+1) log(N+g+w+2)+e+log(e+2)) if the fixed interpreter and loop are part of a constant wrapper. This includes full routing, communication, output selection, and initialization; alternatively use actual code length d. Thus sound exits by any t<=H cover at most O((g+w+1) log(N+g+w+2)+e+log(e+2)) points, when within D. Repetition of the same transition does not increase code length; the actual replay time does grow. If g,w,e <= N^(b+o(1)), b<h, and m=N^(h+o(1)), fraction exiting by H is <=N^(b-h+o(1)) (assuming D covers the code). A correct total deterministic evaluator in this model must have mean actual charged interpreter time >=H(1-(d+1)/m) on the uniform slice; same lower bound for CM with >=1 live control bit. This is a joint bound on one run model; no peak-space lower bound follows. All failed exploration, query generation, execution, decoding and bit-level routing included in H. Fixed uniform program d=O(1) implies all but O(1) slice inputs exceed H. For distinct unrolled transitions one can separately use PCEC-1 with prefix circuit G_t including all routing/guards to get exact coverage O((G_t+1)log(N+G_t+2)), but G_t is not a lower bound on actual minimal gates. A singleton input-adaptive route or an oracle answer is not a global sound exit program. The new all-horizon result improves the fixed-horizon code union, not an unrestricted SAT time bound.

## 3. Uniform family and quantifier audit
For fixed integers h>=2 and q>=1, choose D=ceil(N^h log^2(N+2)) times a sufficiently large fixed constant (or an explicit integer log rounding), m least power of 2 >=4(D+2), H=N^q. For small N where m>2^N use all zero. Lexicographically first good y defines L_{h,q} on first m addresses, zero off slice. Given an explicit table y, a violation is NP: guess code length <=D, simulate every address for H interpreter steps, order first exits (or locate earliest error and count preceding exits), check R_P>=d+2. Prefix-free syntax and interpreter can be chosen polynomial-time checkable, e.g. unary length then payload. Verification time V=soft-O((m+D+H+N)^4) on ordinary multitape, including all simulations and naive sorting, conservative. Thus good property coNP; existential prefix completion is Sigma2; m adaptive prefix tests put L_{h,q} in Delta3^P. h and q independent of PH depth k. For q>=3h+5 a fixed interpreter with naive quadratic circuit evaluation suffices to simulate each circuit of O(N^h) gates within H when supplied as code: d=O(N^h log N)<=D eventually; total evaluator would output all m labels, impossible. So L_{h,q} outside SIZE(O(N^h)) for these q. For smaller q, no circuit-hardness inference from this time-capped program theorem alone. For any fixed q, there is a language in Delta3^P with near-total H-time obstruction to short sound programs on slice. The language depends on q. Cannot exchange forall q exists L with exists L forall q. Choosing q after the evaluator exponent of the same L is circular; choosing a new L changes that exponent.

## 4. MARKED P=NP assumption and fixed exponent p
Assume P=NP only here; fix one deterministic multitape SAT solver with time O(M^p), p>=1 arbitrary. For the canonical construction, use conservative quadratic Cook tableaux. Inner existential violation SAT query size soft-O(V^2), SAT time soft-O(V^(2p)). Outer existence of a good prefix completion encoded by a second quadratic tableau of that same verification computation, size soft-O(V^(4p)), SAT time soft-O(V^(4p^2)). At most m prefix tests, including failures. Joint T=soft-O(m V^(4p^2)), S=soft-O(V^(4p^2)+m+N), CM<=(T+1)S, gates soft-O(T) via ordinary multitape simulation (or conservative O(T^2) tableau unrolling). Physical input residency add (T+1)N only if charged. All descriptions, decoder calls, routing and bit costs included. Upper exponent h+16p^2 max(h,q,1) (up to o(1)), above q and h; this is a conservative upper, not an actual lower. No FP=#P. Qualitative collapse gives no way to compress the dependence on q or h. For arbitrary p, a genuinely source-specific construction of the same hard family with fully charged time/gates b(2h)<=b(h)+A(p) would contradict fixed-h hardness along dyadic h (choose q(h)>=3h+5 before construction). No such contraction proved.

## 5. Bound audit and exact missing implication
Kannan https://hdl.handle.net/1721.1/149016 states forall fixed h exists L_h in Sigma2^P intersect Pi2^P outside SIZE(O(N^h)); our canonical family is Delta3 and not asserted to be Kannan's same language. FLMV https://doi.org/10.1145/1101821.1101822 abstract: c<phi with sufficiently small simultaneous workspace on a deterministic random-access TM. DvM https://doi.org/10.4230/DagSemProc.06111.20 Eq.(4), Lemma 5, Thm 7 (pp.7-8 visually checked) gives deterministic checkpoint exclusion tau+(k-1)sigma<k for compatible full QSAT_k, bit-local quasilinear reduction. No such all-input solver obtained; actual unrestricted forbidden-region entry NONE. The all-horizon probability argument also holds for fixed oracle programs and their fixed schedules; no relativization or algebrization bypass. Natural proofs: dense property on a polynomial-size slice, coNP check on explicit table, not an unconditional P-constructive property useful against all P/poly on full truth tables. No cryptographic premise. First OPEN: derive source-aware contraction of the COMPLETE charged deterministic evaluator for a fixed canonical family, with exponent sublinear in h, or simultaneously subcritical full-QSAT routes from fixed p. Merely repeating shared gates does not establish an inexpensive exit schedule; the clock-capped verifier construction grows with q. P vs NP OPEN.

## 6. Executed checker (JavaScript)
```js
const m=6, codes=["00","01","10","110","1110","1111"];
let schedules=0,thresholdChecks=0;
for(let mask=0;mask<3**m;mask++){
 let t=mask,order=[];
 for(let i=0;i<m;i++){let v=t%3;t=Math.floor(t/3);if(v)order.push([v,i]);}
 order.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 for(let labels=0;labels<2**order.length;labels++){
  let bad=0,d=2;
  for(let y=0;y<2**m;y++){
   let run=0;
   while(run<order.length&&((y>>order[run][1])&1)===((labels>>run)&1))run++;
   if(run>=d+2)bad++;
   for(let H=0;H<=2;H++){
    const r=order.filter(a=>a[0]<=H).length;
    let sound=true;
    for(let j=0;j<r;j++)if(((y>>order[j][1])&1)!==((labels>>j)&1))sound=false;
    if(sound&&r>run)throw Error("prefix");
    thresholdChecks++;
   }
  }
  if(bad!==(order.length>=d+2?2**(m-d-2):0))throw Error("probability");
  schedules++;
 }
}
let good=0;
const schedules2=codes.map((c,j)=>Array.from({length:m},(_,i)=>[(i+j)%m,(i*3+j)%2]));
for(let y=0;y<2**m;y++){
 if(schedules2.every((s,j)=>{let r=0;while(r<m&&((y>>s[r][0])&1)===s[r][1])r++;return r<=codes[j].length+1}))good++;
}
if(good<.75*2**m)throw Error("Kraft");
console.log({schedules,thresholdChecks,good,total:2**m});
```
Output: 15625 schedules, 3000000 threshold checks, 55/64 good tables for the six-code library, zero assertion failures. Finite identity check, not performance evidence. Proposed registry ID RLB-CSPC-STOPPING-PREFIX; update pending conflict-safe append. Independent reconstruction requested via #328.
