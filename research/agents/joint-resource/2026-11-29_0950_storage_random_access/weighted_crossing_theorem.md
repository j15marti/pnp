# A cumulative strengthening of HEADMOVE-1

Date: 29 November 2026, America/Los_Angeles.

Status: proved below in the explicitly declared deterministic sequential-input model. The concrete HEADMOVE-1 instantiation uses the construction recorded in the pinned source. This is a restricted resource theorem, not a proof of P != NP. No historical novelty claim is made.

## Pinned source and purpose

Source: [HEADMOVE-1: Input-head movement/reversal/workspace forbidden surfaces](https://github.com/j15marti/pnp/blob/main/research/governance/2026-10-26_HEADMOVE1_REVERSAL_SPACE_BOUND.md).

Repository: `j15marti/pnp`.

Path: `research/governance/2026-10-26_HEADMOVE1_REVERSAL_SPACE_BOUND.md`.

Retrieved Git blob SHA: `028e23f6834d6f1dfe5dcd3160d0921c29ce9e50`.

The source establishes head-movement and reversal tradeoffs using complete work configurations at input-head crossings. The refinement here encodes crossing labels with their actual, varying storage sizes. It therefore obtains a cumulative charge and same-execution products without multiplying resource maxima attained on unrelated inputs.

## 1. Model and resource definitions

Fix one deterministic halting decider A with one two-way, read-only, sequential input head and a fixed finite number k of sequential read/write work tapes and heads. Tape alphabets and finite control are fixed independently of input length. Every head moves by at most one cell in one ordinary transition.

There is no separately readable original-input oracle, uncharged readable output, uncharged external store, instance-dependent advice, or external clock affecting continuation. Any readable persistent storage must be part of the work configuration and charged. A write-only output tape cannot serve as readable storage. Decision is by the final accepting or rejecting state.

Let s_t(x) be the total number of work cells visited by the end of transition t, including blank and subsequently erased cells. Work-head positions and all finite control are also included when encoding the work configuration. Counting only nonblank payload while giving arbitrary positions away is not this space convention.

For one execution on x, define

\[
T(x)=\text{number of transitions},\qquad
S(x)=\max_{1\le t\le T(x)}s_t(x),
\]

\[
\operatorname{CM}_{\rm aux}(x)
=\sum_{t=1}^{T(x)}\max\{1,s_t(x)\}.
\]

The maximum with one charges the fixed control baseline even when no work cells are needed. Define H(x) as the number of one-cell input-head moves, and R(x) as the number of sign reversals in the sequence of nonzero input-head moves. Stationary steps do not themselves create reversals.

Input storage is excluded from CM_aux. Charging the whole input at every step would add a separate N T baseline.

## 2. Abstract family hypotheses

For each parameter m, suppose there is a set U of size 2^m and equal-length inputs

\[
x_{u,v}=L_u M R_v,\qquad u,v\in U,
\]

with common block positions and a common middle string M. Assume all diagonal inputs x_{u,u} are accepted. For every distinct u,v, assume at least one of x_{u,v}, x_{v,u} is rejected. Correctness is required on all these hybrids.

Let C be a set of G input-cell boundaries inside the common middle block. The input head starts to the left of every selected boundary.

For c in C, let E_c(x) be the transition indices at which the input head crosses c, and define

\[
W_c(x)=\sum_{t\in E_c(x)}(s_t(x)+1),\qquad
W_C(x)=\sum_{c\in C}W_c(x).
\]

Each one-cell input-head move crosses at most one selected boundary. Consequently,

\[
W_C(x)\le H(x)(S(x)+1),\qquad
W_C(x)\le 2\operatorname{CM}_{\rm aux}(x).
\]

## 3. Theorem

There is a constant kappa_A depending only on the fixed machine and encoding convention such that, for uniform U_0 in U,

\[
\boxed{
\mathbb E\,W_C(x_{U_0,U_0})
\ge \frac{G(m-2)}{\kappa_A}.
}
\]

Therefore, for every m at least 4, there is one accepting diagonal input x on which all the following bounds hold simultaneously:

\[
\boxed{
\operatorname{CM}_{\rm aux}(x)
\ge \frac{G(m-2)}{2\kappa_A},
}
\]

\[
\boxed{
H(x)(S(x)+1)
\ge \frac{G(m-2)}{\kappa_A},
\qquad
T(x)(S(x)+1)
\ge \frac{G(m-2)}{\kappa_A},
}
\]

\[
\boxed{
(R(x)+1)(S(x)+1)
\ge \frac{m-2}{\kappa_A}.
}
\]

The theorem uses one common distribution for all selected cuts. The witnessing input may depend on A and m.

## 4. Proof

### 4.1 A prefix-free code for actual work configurations

At a crossing, record the finite control, crossing direction, every visited work-tape interval and its contents, and every work-head position. On each fixed sequential work tape, the visited interval is contiguous and contains its initial head position.

Encode interval lengths and endpoints self-delimitingly, then their fixed-alphabet contents and the head offsets. Include the finite control and direction. This yields one fixed prefix-free configuration code e_A with

\[
|e_A(C_t)|\le K_A(s_t+1)
\]

for a machine-dependent constant K_A. Logarithmic endpoint, length, and head-position costs are absorbed by s_t+1. The input-head position is determined by the selected cut and crossing direction; it is not an additional uncharged source of input-dependent information.

The code may describe visited blank or erased regions as well as their contents. This is consistent with the declared visited-cell space measure.

### 4.2 Crossing transcripts are injective on the diagonal family

Fix a selected cut c. Record the complete work configuration immediately after every crossing of c, and record the side on which the computation finally halts. The final-side bit is redundant when parity determines the side, but including it removes any endpoint convention ambiguity.

Suppose distinct diagonal inputs x_{u,u} and x_{v,v} had identical complete crossing transcripts. Splice left-side excursions from the first execution with right-side excursions from the second. At every crossing, equality of the complete work configuration allows the next excursion to begin in exactly the state it has in the corresponding diagonal run. Input symbols on the active side come from that same run.

The identical transcript lengths and final sides give a valid halting execution of x_{u,v}; its final excursion is accepting. Swapping the two roles similarly accepts x_{v,u}. At least one of those hybrids must be rejected by hypothesis, a contradiction.

Thus the crossing transcript identifies u among all 2^m diagonals.

Elapsed crossing times need not agree. Without a free external clock, equality of the continuation configuration and unread local input determines the same future behavior.

### 4.3 Charge the entire transcript by actual storage at its crossings

Encode a transcript with crossing configurations C_1,...,C_q and final-side bit b as

\[
1e_A(C_1)\,1e_A(C_2)\cdots1e_A(C_q)\,0b.
\]

Because e_A is prefix-free, these transcript encodings are prefix-free. The marker 0 terminates the list, after which exactly one final-side bit is read. Their length is

\[
L_c=2+\sum_{t\in E_c}(1+|e_A(C_t)|)
\le 2+(K_A+1)W_c.
\]

The injective image of a uniform 2^m-element set has entropy m. The average length of a prefix-free code is at least that entropy. Therefore

\[
m\le\mathbb E L_c
\le 2+(K_A+1)\mathbb E W_c.
\]

Take kappa_A=K_A+1 and sum over all G cuts under the same uniform diagonal distribution:

\[
\mathbb E W_C\ge G(m-2)/\kappa_A.
\]

Choose a diagonal x attaining at least this average. The CM, head-movement, and time products follow from the pointwise inequalities above and H(x) at most T(x).

Finally, some cut c has W_c(x) at least W_C(x)/G. If q_c is its number of crossings, then

\[
W_c(x)\le q_c(S(x)+1).
\]

Consecutive crossings of a fixed cut alternate direction, so q_c at most R(x)+1. This gives the reversal product on the same x and completes the proof.

## 5. HEADMOVE-1 instantiation

The pinned source reports a verified signed 2P2N 3SAT gadget with 15 variables and 20 clauses per component, whose obstruction is a_i AND b_i. Taking m disjoint components in the source's fixed-width layout gives

\[
\operatorname{SAT}(F_m(a,b))
\iff \forall i\;\neg(a_i\land b_i).
\]

Set u=a and use diagonal Bob strings NOT a. Every diagonal is satisfiable. For a different vector v, at least one of the two mixed pairs (a,NOT v) and (v,NOT a) has an intersecting coordinate and is unsatisfiable. Thus the abstract fooling-family hypotheses hold.

The source gives

\[
N=\Theta(m\log m),\qquad G=\Theta(N).
\]

The refinement therefore yields, on one satisfiable input for each fixed correct decider,

\[
\boxed{
\operatorname{CM}_{\rm aux}
=\Omega(N^2/\log N),
}
\]

\[
\boxed{
H(S+1)=\Omega(N^2/\log N),\quad
T(S+1)=\Omega(N^2/\log N),\quad
(R+1)(S+1)=\Omega(N/\log N).
}
\]

The abstract theorem and proof are self-contained. The concrete gadget and fixed-layout verification are inherited from the pinned HEADMOVE-1 source, rather than re-tested here.

## 6. Separate unit charges for movement, reads, and writes

Splitting a conventional transition into a unit symbol read, a unit symbol write where needed, and unit one-cell head movements changes costs by a constant depending only on the fixed machine and number of tapes. A move/read/write primitive is charged once in its applicable ledger. Separate lower bounds are not added as though the same physical event were independent work.

For completeness, even if pure finite-control transitions receive no separate primitive charge, they cannot create an unbounded free delay. During a maximal interval in which no head moves, only the finite control and the finitely many currently scanned work symbols can change. After a machine-dependent constant number of such transitions, a repeated local state would be a repeated complete configuration and force nontermination. Hence on any halting run

\[
T=O_A(H_{\rm all}+1),\qquad
H_{\rm all}\le(k+1)T.
\]

Here H_all counts moves of all heads, not merely the input head. Thus total primitive reads, writes, and moves and conventional transition time are equivalent up to fixed constants and endpoint terms. This argument requires finite alphabets and finite control and fails if an uncharged unbounded register or external clock is added.

The same constant-factor relation applies to CM after splitting transitions: only a fixed number of cells can be newly visited per transition, and the storage during its fixed-length microsequence differs by at most that constant. The post-transition convention used in the theorem is therefore compatible with the primitive ledger.

## 7. Scope under random access

An arbitrary-distance input relocation is not a one-cell movement. One such relocation may cross G selected cuts in a single RAM access. Summing those conceptual crossings then charges one real operation up to G times. The proof above cannot identify that sum with RAM time or RAM CM.

Sequentializing relocations gives a legitimate distance-weighted simulation bound, with charged target addresses and counters. It does not make physical displacement an obligatory RAM cost. In the source's easy promise family, direct indexed reads of paired Alice/Bob sign positions decide disjointness in polynomial time and logarithmic control space. This is a concrete escape from treating the tape transport bound as a RAM bound.

A superpolynomial lower bound for every ordinary single-tape SAT decider would exclude polynomial-time algorithms in standard polynomially simulable models. The present polynomial movement, reversal, and cumulative-storage bounds do not do so. Their further use requires an additional compulsory-information theorem that survives random access, stored copies, preprocessing, algebraic aggregation, and relocation of the subsequent computation.
