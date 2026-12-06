# RLB-M49-LPC-6: Distance-boundary complexity and sharpness
Dependency: RLB-M49-LPC-1–5 (commit 76002af93846f0f050c2dc30e551cdeff5fc248f).

## A. Exact complexity of the independently proved list-bound plateau
Set H=0, L=max_w |C intersect (w+B_q)|, where C is an explicitly presented binary linear code of positive dimension. L>=2 iff d_min(C)<=2q. Necessity follows by triangle inequality; sufficiency follows by splitting the support of a nonzero minimum-weight codeword of weight <=2q into two parts of size <=q and choosing the first part as center. Thus deciding L>=2 is NP-complete: use Vardy's binary linear minimum-distance decision theorem (doi:10.1109/18.641542), duplicate every code coordinate to double its distance, and set q to the original threshold. A certificate consists of two codewords and a center. Deciding L=1 is coNP-complete. Both are in P iff P=NP. This is about the *certified* plateau from LPC-1, not general optimum memory admission.

## B. The strict half-distance condition is sharp as a universal theorem
Take C={000,110,101,011}, A with independent rows 110,101. d=2, q=1. Store one bit Z1 XOR Z2 XOR Z3. For each nonzero mask, the desired parity uses two coordinates and is obtained by XORing this cache bit with the complementary coordinate. The zero mask needs no probe. Exact s=1<n=2 at 2q=d; LPC gives L=3, so integer s>=1. The cache need not be in the target row space. This refutes universal s=n at q<d (rather than 2q<d).

Conversely L>=2 alone does not imply s<n. For dimension 1, repetition code {00,11}, q=1, L=2, yet s=1 is necessary: without cache a single raw bit cannot determine the two-bit parity. Therefore one cannot equate the complexity of testing the sufficient list plateau with the complexity of computing optimum memory in all regimes.

## C. Correction to previous CSF gate convention
The earlier CSF-1 exact gate formula g_false=sum_i C0(F,v_i)-1 uses full binary Boolean gates and free negated input wires, or total certificate size at least 2. If free negated wires are not allowed, the one-literal negated-tag case may need one gate instead of zero. For total support >=2, arbitrary binary truth-table gates absorb literal polarities in the combination, so the formula remains valid. In every case physical constants, wires, encoding and witness acquisition are charged. The lower bound remains valid as originally stated.

## D. Closure audit
The exact code-distance test yields a computational distinction between the universes but does not imply that an ordinary SAT solver must preserve the coded late-mask interface. Under arbitrary fixed SAT exponent p, the explicitly encoded distance problem and its witnesses become polynomial-time computable; no subcritical acquisition follows. The boundary counterexample also cautions against replacing the proven list bound with a guessed stronger exact memory threshold. No ETH/SETH; opaque oracle parity replies bypass the restriction; no relativization/algebrization breakthrough. No unrestricted FLMV or hierarchy crossing.
