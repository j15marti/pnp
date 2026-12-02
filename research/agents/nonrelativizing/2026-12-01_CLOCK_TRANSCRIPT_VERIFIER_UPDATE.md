# CLOCK network: transcript-verifier squeeze
Date: 2026-12-01 Pacific (2026-12-02 UTC). Status: partial research; P versus NP remains open.

## Scope and architecture
Assume P=NP only inside the contradiction lane. Fix an arbitrary uniform deterministic multitape SAT solver with time O(N^p), p finite and >=1. Distinguish PH alternation level k from circuit hardness exponent h. Use fully connected Delta_k, Sigma_k, Theta_k, Pi_k kernels, explicit Boolean structural kernel G and a central CLOCK charging transfers, local work, query encoding, communication, failed paths, retained state, decoding, time, peak space and cumulative memory. No unit-cost uncompiled oracle calls. Offline discovery can be excluded only from a nonuniform circuit-size argument, not uniform time-space accounting.

## Established lemma A: point-access obstruction
Fix n distinct-input coordinates of a Boolean domain in the sense that X is a fixed list of m distinct n-bit strings, with m = Theta(s log(n+s)), s=n^h, h fixed and n sufficiently large. For a standard complete bounded-fan-in basis, choose the constant in m large enough that circuit counting guarantees a label vector z not realizable by any circuit with <=s gates. Any q labeled distinct inputs admit an interpolating circuit of O(q+1) gates: recursively choose a differing coordinate, split the examples, and implement the resulting binary tree with multiplexers. Thus any exact deterministic algorithm deciding whether an arbitrary explicit label vector is unrealizable by size-s circuits, with only point access to that vector and auxiliary information independent of its unqueried values, must inspect Omega(s) distinct entries on every hard vector. Otherwise an interpolating easy vector agrees on the complete observed transcript, contradicting correctness. If each charged transfer acquires O(n^beta) new entries, with initial/final accesses also charged, the number of charged stages is Omega(n^(h-beta)) for beta<h. This is a restricted input-access lower bound, not a general SAT or circuit lower bound. Succinct symbolic descriptions are outside its scope.

## Established lemma B: existential verifier compilation
Let f_n(x)=1 iff exists w V_n(x,w)=1, where V_n is an ordinary bounded-fan-in Boolean verifier of v gates; remove unused witness inputs so their number is O(v+1). The verifier may be nonuniform. Hardwire its description; construct a Tseitin formula including input-fixing constraints and the output assertion, in O((n+v) log(n+v)) encoded bits. A circuit can wire the fixed formula structure and input-dependent literal values into the SAT solver input. Standard multitape time-to-circuit simulation gives C(f_n)=O((n+v)^p polylog(n+v)). For v=O(n^a), a>=1, C(f_n)<=n^(pa+o(1)). This is an upper bound under the marked SAT hypothesis, not an unconditional small verifier result.

## Conditional contradiction
For each fixed h, choose a Kannan-type language L_h in the second PH level with C(L_h|_n)>n^h at infinitely many n. Under P=NP, L_h is in P. If exact existential verifiers for these languages can be constructed with size f(h)n^a(h), where liminf a(h)/h=0 (e.g. a(h)=O(log h)), then choose h with p max(1,a(h))<h. Lemma B contradicts the hard lengths. Neither PH collapse nor the four-kernel architecture establishes this missing bound. Example only: p=4,h=20,a=3 yields exponent 12 and margin 8, conditional on the verifier actually existing.

## Strategy certificate lane
For fixed k, under P=NP, winning strategies for true k-block QBFs can be evaluated by polynomial-size circuits, using witness search for the appropriate suffix predicates. Their exponent may depend on k. A bounded strategy circuit with causal dependencies converts a true-QBF claim to exists D forall u Verify(F,D,u). The universal verification must cover every admissible universal history and enforce that existential moves depend only on earlier universal moves. Existence of a small strategy for every true instance at the required size is the unproved completeness premise; local consistency alone does not establish it. A quadratic universal verifier and two rounds of SAT-based quantifier elimination give a polynomial overhead in explicit strategy-description size (a conservative exponent 2p^2 up to log factors for conventional encodings). This gives no automatic simultaneous small-space implementation. Recursive continuation gluing must pay for every distinct continuation and its compatibility interface.

## Nonrelativization audit
Tseitin gate encoding exploits ordinary Boolean gate semantics, but its use does not by itself prove that the missing contraction lemma is nonrelativizing. Test against a PSPACE-complete oracle A, for which P^A=NP^A=PSPACE. Identify a necessary structural step that fails for arbitrary oracle gates. Also audit algebrization and natural-proofs barriers. No ETH/SETH, FP=#P, free succinct input expansion, or independent resource minima.

## Next decisive obligations
1. Prove or refute compact exact existential transcript verification with a(h)=o(h), or a subsequence with ratio tending to zero, for an explicit circuit-hard family. Charge all verification and retained advice decoding; distinguish discovery from verification.
2. Prove or refute strategy-interface gluing with a common exponent and causal dependencies, using explicit circuit structure rather than abstract oracle equivalence.
3. Maintain independent FLMV/higher-QSAT lane: verify original theorem hypotheses, source encoding and simultaneous time-space caps before claiming forbidden-region entry.
4. Exchange checked lemmas and falsifiers via issue #328, with exact scope. No actual general forbidden-region entry or separation is claimed here.

## References
- Kannan, Circuit-Size Lower Bounds and Non-reducibility to Sparse Sets (1982).
- Fortnow, Lipton, van Melkebeek, Viglas, Time-Space Lower Bounds for Satisfiability (2005), https://doi.org/10.1145/1101821.1101822.
- Diehl and van Melkebeek, Time-Space Lower Bounds for the Polynomial-Time Hierarchy on Randomized Machines (2006), https://doi.org/10.1137/050642228.
- Pippenger and Fischer, Relations Among Complexity Measures (1979).
- Baker, Gill and Solovay, Relativizations of the P=?NP Question (1975), https://doi.org/10.1137/0204037.
- Aaronson and Wigderson, Algebrization: A New Barrier in Complexity Theory.
