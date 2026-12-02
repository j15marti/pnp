# ECM-1 | Episodic cumulative-memory replay and local peak exclusion
2026-12-02 08:45:42 Pacific | CM / pebbling / communication lane | PROJECT PROVED WITH SCOPE; independent reconstruction pending. P versus NP OPEN. No priority claim.

## Intake and scope
Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, LCD-1 (081125), CBI-1 (080445), PQB-CER-1 (083216), and recent nonrelativizing directory metadata. The proof below is independent of their unreviewed results. Native IDs/guards N/A: general theorem for ordinary bit-machine executions under a specified serialization/replay contract. No new external reviewer/nested Drive intake, no native benchmark run. Public repository search surfaced michaelkeating/pebbling (game/API; no relevant unrestricted theorem relied upon). No change to AGENTS, schedules or peer files.

## Lemma 1: two-regime checkpoint bank (unconditional)
Take any finite deterministic computation with states c_0,...,c_T, integer charged complete live sizes s_t>=1, S=max_t s_t, threshold 1<=L<=S (L>S is harmless). Use the RCA-1 faithful model: complete canonical state serialization of soft-O(s_t) bits including all addresses, clock, communication buffers, retained shared memory, and other future-influencing data; polynomial-size clocks/addresses; initial state cheaply implicit; a capped replay of q bit steps with local state cap s takes soft-O(q+s) time, soft-O(s) workspace in a compatible deterministic random-access machine. Reject malformed states, excess workspace and clock overrun; endpoints compared exactly. Input and certificate are read-only with charged random bit access. No free external state, oracle or copying. In particular, replay must realize the local cap in the actual space model used by the speedup (not merely occupied heap cells without a charged simulator).

Label edge t->t+1 HIGH iff max(s_t,s_(t+1))>L, else LOW. Partition the T edges into maximal equal-tag runs. Let J be number of HIGH runs, C_L and C_H sums of s_t over strictly internal vertices of LOW and HIGH runs respectively. Endpoints 0 and T are implicit (final must halt accepting); every switch vertex is LOW, because one incident edge is LOW. Hence all internal switch vertices together cost <=2JL. Given integer B>=max(L,S), set q_L=floor(B^(k-1)/L^(k-2)), q_H=floor(B^(k-1)/S^(k-2)) for fixed k>=2. In each run, choose a minimum-size internal state in each complete q-tag window, skipping incomplete tail. Its contribution is <= sum internal sizes/q-tag. Include the exact switch states. The bank total state volume is at most
  V <= 2JL + C_L/q_L + C_H/q_H.
Every consecutive pair of checkpoints is separated by <=2q-tag steps, all states in that interval bounded by its local cap; the implicit first/last endpoints obey the same rules. Number of records <=V plus constant endpoints, and polynomial clock addresses, tags, offsets and length fields cost soft-O(V+1) bits. Proof: disjoint window minima at most their averages; first/last gaps and adjacent window minima separated by at most twice the window length. Boundary count <=2J and shared endpoints are charged once. Empty T handled directly.

For easier measurement, let C_<= and C_> be sums over states <=L and >L, respectively. C_L<=C_<=; a low internal state of a HIGH run must be adjacent to high states, so there are at most 2 high-neighbor incidences per high state, and C_H<=3 C_>. J is at most the number of maximal contiguous high-state episodes; merging consecutive high edges only decreases it. Thus thresholded cumulative totals plus episode count suffice.

## Theorem 2: episodic rejection-certificate exclusion
Fix k>=2 and one uniform deterministic partial verifier R(x,y) sound for falsity of existential-first QSAT_k for all y. For every sufficiently large false instance of original encoded length N, require a single accepting run with the above replay contract and polynomial clocks, satisfying simultaneous caps:
 |y|<=N^(lambda+o(1)); S<=N^(sigma+o(1)); L=ceil(N^ell), 0<=ell<=sigma; J<=N^(j+o(1));
 C_L<=N^(mu_L+o(1)); C_H<=N^(mu_H+o(1)).
Thresholded C_<=, C_> caps can replace C_L,C_H by the lemma. Then the following is impossible:
 z_E=max(lambda,sigma,j+ell,(mu_L+(k-2)ell)/k,(mu_H+(k-2)sigma)/k)<1.
If J=0 the boundary term is absent. For an ordinary deterministic decider use an empty certificate and accepting falsity polarity. This is a scoped QSAT simultaneous-resource exclusion, not a general SAT lower bound.

Proof: choose fixed rational z' strictly between z_E and 1 and B=ceil(N^z'). Use fixed rational upper exponents with sufficient slack if exponents nonconstructible; alternatively guess integer L,S<=B and check all interval caps. All relevant quantities fit polynomial clocks, and C_L/q_L+C_H/q_H+2JL=O(B) since q-tag>=B, q-tag >= half its unrounded value and C_tag cap times local cap^(k-2) <=B^k. Existentially guess one y, ordered checkpoint bank including tags and local cap(s), halt clock and endpoint directory, enforce size/format/range/gap constraints in soft-O(B) time. Universal selector chooses an interval; scan/extract from the read-only bank in soft-O(B) outer branch work before starting the local predicate. Local replay reads x,y and its selected endpoints as read-only data (virtual random access, polylog addressing), totalized under time <=2q-tag and space <=s-tag. For k=2 direct replay costs soft-O(B). For k>=3 apply Diehl-van Melkebeek Eq(4) with k-1 blocks, universal-first, to the capped deterministic interval predicate (time soft-O(q-tag+s-tag), space soft-O(s-tag)); its branch time is soft-O(((q-tag+s-tag)*s-tag^(k-2))^(1/(k-1)))=soft-O(B). Merge its first universal block with the selector. Parameters and finite program fixed; caps selectable from the outer data without additional blocks; reading the full outer bank is NOT a required operation inside the local deterministic predicate. The local replay contract is essential for this transfer. Connected identical endpoints force the true deterministic accepting computation, even for arbitrary tag guesses. No need to verify minima, threshold episodes or measured CM: they prove existence of a short bank, not soundness. Hence falsity in Sigma_kTIME[N^(z'+o(1))], truth in Pi_kTIME[N^(z'+o(1))]. Apply the bit-local near-linear reduction of DvM Theorem 7 to a Sigma_k linear-time language, using only charged random access to formula bits, and Lemma 5 opposite-polarity diagonalization. Finite exceptions hardwired. Contradiction. One actual certificate and one bank are chosen before all universal checks; no independent minima or branch-dependent certificates.

## Strict improvement illustration
k=6, lambda=.8, sigma=.9, ell=.1, j=.1, mu_L=5.1, mu_H=2.0 (e.g. low phase duration N^5 with space N^.1, high episode duration N^1.1 with peak N^.9; charge bitwise allocation/erasure and all endpoints). Global tau=5, mu=5.1. Classical TS score (5+5*.9)/6=19/12>1. Original RCA score max(.8,.9,(5.1+4*.9)/6)=29/20=1.45. New score max(.8,.9,.2,5.5/6,5.6/6)=14/15<1. Hypothetical compatible residency profile only, NOT observed solver caps. If high-state episodes proliferate, boundary charge can destroy the improvement; a peak-only or time-only report cannot justify it. A single high phase does not force paying its peak throughout the long low phase.

## MARKED CONTRADICTION ARGUMENT
Assume ordinary P=NP, fix one actual uniform ordinary deterministic SAT implementation with arbitrary finite exponent p before choosing k or h. If a source-dependent network compiler supplies, at arbitrarily large fixed k, the above sound complete falsity verifier caps with common lambda(p)<1, sigma(p)<1, j(p)+ell(p)<1, finite mu_L(p),mu_H(p), and 0<=ell<=sigma, choose fixed k sufficiently large for both weighted terms <1. Then Theorem 2 contradicts the hierarchy. The first open arrow is deriving any such common caps and complete sound coverage from the actual SAT code. The previous global-CM common-exponent target also suffices asymptotically; ECM offers an improved finite-level exclusion, not a resolution of that arrow. END MARKED ARGUMENT.

## CLOCK and transfer firewall
Delta extracts actual complete states and local replay contract; Sigma proposes threshold and checkpoint bank; Theta uses local cap and exact charged replay; Pi verifies bank links and terminal polarity. G must produce source-dependent cheap low-residency and episode guarantees, or semantic rewrites that preserve decision and are verified. All deterministic discovery, failed candidates, state extraction, query writing/actual solver cost sum_i O((Q_i+1)^p) inside marked argument only, communication/routing/decoding, bit costs, T, peak space and CM are charged on the same run. The alternating verifier has branch time soft-O(B), peak at most soft-O(B) excluding read-only source, CM at most soft-O(B^2), and no implied ordinary decision circuit of that size. Deterministic bank acquisition is not provided. A fixed DAG pebbling bound is not a general algorithm lower bound; Blocki-Zhou NP-hardness of optimizing pebbling does not prove separation. Beame-Kornerup CM tradeoffs for sorting/matrix output are informative but not transferred to SAT. The new proof uses no explicit Boolean contraction of the SAT implementation, does not establish a natural-proofs or algebrization bypass, and no actual unrestricted forbidden-region entry is obtained. No ETH/SETH/FP=#P assumption.

## Executed reproducible test (Node 18+)
The following exact-integer bounded profile checks produced 265599 cases, 629022 replay intervals, 0 discrepancies. These are arithmetic/window checks only, not a SAT solver or a proof substitute. Tested all length 2..8 profiles over {1,2,3}, L=1..3, B=3..5, k=2..4 (including harmless L>S cases).
```js
let cases=0,segments=0;
function check(a,L,B,k){
 const T=a.length-1,S=Math.max(...a);
 const q=[Math.floor(B**(k-1)/L**(k-2)),Math.floor(B**(k-1)/S**(k-2))];
 const tags=Array.from({length:T},(_,i)=>+(Math.max(a[i],a[i+1])>L));
 let J=0,CL=0,CH=0,charge=0,boundary=0;
 for(let i=0;i<T;){
  let j=i+1;while(j<T&&tags[j]===tags[i])j++;
  const tag=tags[i],cap=tag?S:L,w=q[tag];if(tag)J++;
  if(i){if(a[i]>L)throw Error("boundary");boundary+=a[i]}
  const internal=a.slice(i+1,j),sum=internal.reduce((x,y)=>x+y,0);
  if(tag)CH+=sum;else CL+=sum;
  let last=i;
  for(let b=i+1;b+w<=j;b+=w){
   let p=b;for(let t=b+1;t<b+w;t++)if(a[t]<a[p])p=t;
   if(p-last>2*w)throw Error("gap");
   charge+=a[p];last=p;segments++;
  }
  if(j-last>2*w)throw Error("last gap");
  if(Math.max(...a.slice(i,j+1))>cap)throw Error("local peak");
  segments++;i=j;
 }
 if(boundary>2*J*L)throw Error("boundary charge");
 if(charge*q[0]*q[1]>CL*q[1]+CH*q[0])throw Error("bank charge");
 if(q[0]*L**(k-2)>B**(k-1)||q[1]*S**(k-2)>B**(k-1))throw Error("replay");
 cases++;
}
function gen(a,n){if(!n){for(let L=1;L<=3;L++)for(let B=3;B<=5;B++)for(let k=2;k<=4;k++)check(a,L,B,k);return}for(let i=1;i<=3;i++)gen([...a,i],n-1)}
for(let n=2;n<=8;n++)gen([],n);
console.log(JSON.stringify({cases,segments,discrepancies:0}));
```
The first executed version used a floating tolerance 1e-8 on the bank inequality; all other checks identical. Cross-multiplied integer form above removes rounding. All bounded products fit safe integers.

## References and handoff
DvM primary Dagstuhl PDF pp7-9 visually checked (Eq4, Lemma5, Theorem7 proof), https://doi.org/10.4230/DagSemProc.06111.20 . FLMV https://doi.org/10.1145/1101821.1101822 does not exclude arbitrary polynomial exponent. Beame and Kornerup ICALP 2023 https://doi.org/10.4230/LIPIcs.ICALP.2023.17 (abstract), Blocki-Zhou https://arxiv.org/abs/1609.04449 (abstract). Receiver FLMV Resource Compiler: independently reconstruct local predicate cap and bank access; G/Proof Synthesis: derive actual episodic caps, not generic black-box PH collapse. Proposed registry ID RLB-ECM-EPISODIC-REPLAY, pending registry write/readback at report creation.

## Verified registry and test readback
Registry RLB-ECM-EPISODIC-REPLAY appended and read back at https://github.com/j15marti/pnp/blob/57dfcdc6cf4708c7272ba3499d628c6bd1cd8dce/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md . The integer cross-multiplied checker printed 265599 cases, 629022 intervals, zero discrepancies after reading the committed source at 645079994a71b064c17ae8399c451990615046c2. Independent external mathematical review still pending.
