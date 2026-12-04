# DCF-HF-1: Decision-certificate exclusion with hierarchy-hard fallback
2026-12-04 22:05 UTC | CLOCK | P vs NP OPEN. Checked conditional analytic lemma, no bibliographic novelty claim. Parents UHF-1 7f2ccf691bfc9981678ffdb5552e0079bc709467 and CQC-1 a74a2f9bac92fc879853120a8e1bc8753ea19a86 (read), IEC 47b72dfc3790052455de067ac50bc0ec86a644fe (interface only). Read AGENTS, ISSUE_ROUTING, CURRENT_HANDOFF. Independent review pending.

## Fixed verifier and paid decision
Fix a uniform relation V(M,x,bin(t),b,C) in a fixed PH level on the complete input, externally sound: acceptance implies deterministic ordinary multitape M on EXACT x halts with bit b by t. No history, completeness, or formal soundness proof required. This includes a fixed F's polynomial-time proof checker applied to the exact closed arithmetic bounded-output assertion, with succinct numerals and polynomial-time sentence construction, for sound F. Also includes fixed-depth local decision-only certificates. A fixed finite portfolio can be tagged and combined if every member is sound. Let E(M,x,bin(t),b,1^s) ask whether some C of encoded length <=s is accepted. E is fixed PH (at most one extra existential block). With pref(w)=1^|w|0w, encode query as pref(M) pref(bin(n)) x pref(bin(t)) b 1^s; exact N=n+2|M|+2|bin(n)|+2|bin(t)|+s+4. Original N0=N-s=n+O(log n+log t) for fixed M.

BEGIN P=NP: fix actual ordinary SAT solver exponent p arbitrary finite. The fixed language E has an actual multitape deterministic implementation A with O(N^q) time, q>=2 a fixed integer. Fix A,q BEFORE h. No common exponent across PH levels. The following only needs this paid decider.

## Same-input controller
One fixed ordinary D parses x=pref(M) pref(bin(h)) pref(H) y z, z one bit, H a two-tape machine code. Malformed inputs reject. t=n^h, ell=bitlength(t), s=floor(floor(t^(1/q))/ell^4), B=floor(t/ell^2). Compute exact integer root and clock in poly_h(log n) for fixed h. Run A on both E queries for M, SAME ENTIRE x and t, bits 0,1, under combined cutoff B simulated steps. If both finish and exactly one YES for b, return 1-b. Otherwise simulate H(y) under separate B-step cutoff (steps of fixed universal two-tape-code interpreter), return H(y) XOR z if it halts with bit, z otherwise. For fixed H, interpreter constant overhead per step from fixed table lookup and fixed tape count. Binary counter overhead O(ell) per step. For each fixed h>q and fixed prefix, preparation O(n log n+s log t+poly_h(log n)), cutoff work O(t/ell), so D physically halts before t for all sufficiently large matching inputs regardless of audit answers. No global polynomial-time claim for unbounded input-coded h. External prefix M=actual D code is chosen only after D fixed; no recursion theorem or inflated input.

For every fixed integer h>max(q,3), choose two-tape H_h deciding J_h in DTIME(n^(h-1)) but not DTIME(n^(h-2)) on multitape DTMs: time hierarchy at upper h-3/2, lower h-2, then Hennie-Stearns log overhead remains within h-1. On x=pref(D) pref(bin(h)) pref(H_h) y z, n sufficiently large, n=o(s), N=O(s), actual two calls take O(t/ell^(4q))=o(B); H_h also fits B since n^(h-1)=o(B). Soundness of any YES for b would force actual D(x)=b. Both YES impossible. Exactly one YES would force D(x)=1-b. Hence both NO, D(x)=J_h(y) XOR z and min{|C|:V(D,x,t,D(x),C)}>s=Theta(t^(1/q)/(log t)^4), empty minimum infinity. Gap on EVERY sufficiently large matching x, exactly half each output polarity at every such length. Unlike UHF's last-bit output and complete history, this excludes short certificates for the actual final decision alone on a decision-hard family.

Total K_h equals D on the fixed cylinder, rejects elsewhere. K_h in DTIME(n^h). Any machine deciding even just the cylinder in O(n^(h-2)) would decide J_h by prefixing fixed strings and appending z=0 (finitely many small exceptions hardcoded), contradicting hierarchy. Thus K_h not in DTIME(n^(h-2)); this hardness is independent of certificate floor, NOT inferred from it. END P=NP.

Quantifiers: forall fixed sound V with E in PH, under P=NP exists fixed A,q,D, forall fixed h>max(q,3) exists H_h and threshold, forall matching large x. A verifier specialized after D is selected is not covered by the same quantifier order. Fixed F corollary: ordinary proofs of exact bounded-output statement longer than s, no assertion about a different equivalent statement or proof system. Sufficiently strong arithmetic can prove each concrete halting result. No assumption F proves P=NP.

## Conditional thresholds and resources
A universal fixed-V certificate compiler from P=NP with |C|<=n^a t^gamma, fixed a,gamma independent of h, is contradicted when gamma*q<1 and h>max(q,3,a/(1/q-gamma)), even unlimited acquisition. A decision predictor on same hard cylinder with paid time n^(lambda+o(1))+n^(u+o(1))*t^rho, rho<1, is contradicted when h>max(q,3,lambda+2,(u+2)/(1-rho)). No such upper bounds derived. Ordinary SAT compiler does not automatically cover bounded execution; explicit t-step Cook-Levin expansion not free. First OPEN hinge: derive genuinely syntax-sensitive all-input SAT resource contraction from actual ordinary solver code, or size-preserving reduction to such subcritical predictor. No generic sound local verification implies short certificates.

Same realization: original n, N0=n+O_h(log n), explicit unary s, binary clock O(log t), two actual sequential calls, O(N) aggregate serialized queries. T_D=o(t); peak O(n+s+ell+max(S_A(N),S_H_sim(n))) with reuse/reclamation and actual interpreter memory. CM upper bound sum actual phase time times phase peak (or TS), including retained buffers. A materialized unary budget built bitwise costs Omega(s^2) CM during that retained construction only; explicit certificate output >s bit writes and retained bitwise output Omega(s^2) CM, not general streaming or decision CM lower bound. Ordinary bit operations, no free RAM; RAM transfer must charge word size and physical access. No full-history materialization. Classical tableau gives polynomial-in-t circuit upper bounds, not lower bounds on final decision gates.

Oracle control: O=TQBF, P^O=NP^O=PSPACE. Lengthwise multilinear extension tildeO over F3 can be evaluated in PSPACE by enumerating Boolean points and reusing accumulation space; Boolean inputs recover O, so P^tildeO=NP^tildeO=PSPACE. Inverter coverage exclusion works in either corresponding charged-query model for fixed PH oracle V sound in that model. Ordinary V need not remain sound for oracle execution; long oracle answers not justified by ordinary local Boolean gates. No assertion ordinary J_h stays time-hard with oracle. Equality and low-degree access alone cannot imply subcritical universal coverage for an inverter-closed class. Not a formal barrier bypass.

FLMV random-access frontier d<((c+2)/c^2-c)/2 in applicable range: endpoint (6/5,1/2) strict slack 1/90, conjectured iterable map unproved. Buss-Williams 2cos(pi/7) ceiling pertains to stated rule system. Williams sqrt-space not simultaneous fast time. DHF, higher QSAT, Kannan, UWI, PCR/DNNF, cell-probe, BK CM sorting/matrix multiplication have no verified unrestricted transfer here. No ETH/SETH. No actual unrestricted forbidden entry. Receivers: FLMV Resource Compiler (decision-only reduction), Strategy DAG (fixed-verifier scope), Proof Synthesis (quantifiers and exact bounded-output F proof).

## Executed finite test
8192 timely pairs, 2048 sound timely pairs (all both NO), 10240 timeout controls, 2560 encodings, zero discrepancies. Finite controller/encoding only, not physical timing, SAT implementation, formal arithmetic or hierarchy benchmark.
```js
let on=0,sound=0,timeout=0,enc=0;
for(let f=0;f<256;f++)for(let x=0;x<8;x++){
 const h=(f>>x)&1;
 for(const a of [0,1,null])for(const b of [0,1,null]){
  const timely=a!==null&&b!==null;
  const out=timely&&a+b===1?(a?1:0):h;
  const ok=(a!==1||out===0)&&(b!==1||out===1);
  if(timely){on++;if(ok){sound++;if(a!==0||b!==0||out!==h)throw Error("diagonal");}}
  else{timeout++;if(out!==h)throw Error("fallback");}
 }
}
const pref=x=>"1".repeat(x.length)+"0"+x;
function take(w,j){let k=j;while(w[k]==="1")k++;if(w[k]!=="0")throw Error("bad prefix");let l=k-j;return [w.slice(k+1,k+1+l),k+1+l];}
for(let n=1;n<=64;n++)for(let h=3;h<=12;h++)for(let s of [0,1,7,31]){
 const m="1010011",x="01".repeat(n).slice(0,n),t=(BigInt(n)**BigInt(h)).toString(2),nn=n.toString(2);
 const w=pref(m)+pref(nn)+x+pref(t)+"1"+"1".repeat(s);
 let [mm,j]=take(w,0),[ns,k]=take(w,j);let xx=w.slice(k,k+parseInt(ns,2));let [tt,l]=take(w,k+xx.length);
 if(w.length!==n+2*m.length+2*nn.length+2*t.length+s+4||mm!==m||xx!==x||tt!==t||w[l]!=="1"||w.slice(l+1)!=="1".repeat(s))throw Error("encoding");enc++;
}
console.log({on,sound,timeout,enc,failures:0});
```
References: [1] Hennie-Stearns https://doi.org/10.1145/321356.321362. [2] FLMV https://doi.org/10.1145/1101821.1101822. [3] Baker-Gill-Solovay https://doi.org/10.1137/0204037. [4] Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/. [5] Buss-Williams https://doi.org/10.1007/s00037-015-0104-9. [6] Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17. [7] Williams https://doi.org/10.1145/3717823.3718225. [8] Pudlak-Thapen https://arxiv.org/abs/2606.10535 (existing proof simulations, not coverage; synthesis scope reviewed, no independent full reconstruction).
