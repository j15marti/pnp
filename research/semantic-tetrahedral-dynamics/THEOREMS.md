# 2. Exact four-port theorems and exception structure

**Status: PROVED WITH SCOPE.** Abstract mask results apply to specified four-port Boolean relations, not to arbitrary larger regions or all algorithms. The exhaustive audit independently checks each finite relation and exact rectangle-cover rank. Port order is 0,1,2,3 around a disk. Planar splits are 01|23 and 03|12; the remaining 02|13 split may be used algebraically but is not a planar two-vertex split.

## Theorem 1. Exact hub rank

For a port partition A|B, let M(a,b) be the compatibility matrix. An existential q-state hub implements the relation iff its support is a union of q all-one rectangles. The minimum q is its Boolean rectangle-cover rank (empty relation rank 0).

Proof: each hub state h contributes the product of the permitted A-side and B-side words. Conversely each covering rectangle is an admissible hub state with those two side sets. Rectangles may overlap. In the audit, all nonempty row/column subset rectangles are generated; exact dynamic programming covers an uncovered entry using only rectangles contained in the ORIGINAL support. This allows overlaps and proves the computed minimum.

## Theorem 2. Classification of planar four-state exceptions in a parity sector

For fixed even parity, write a=x0, b=x1 and p=x0 XOR x2=x1 XOR x3. Every word has form (a,b,a XOR p,b XOR p). Let R_p be the subset of the four possible (a,b) pairs for p=0 or 1.

Both planar splits require four states iff exactly one slice R_p is the full four-word square and the other contains at most one element from each complementary pair {(a,b),(1-a,1-b)}. The second slice has at most two words and, if it has two, they share one coordinate, hence form a rectangle and an affine line.

Proof: For each planar split its compatibility matrix decomposes into two disjoint 2-by-2 parity blocks. Such a block has rectangle rank two exactly if it contains a complete diagonal or antidiagonal but not the full block. Define D_{p,q}=1 if both complementary pairs of words in slice p with a XOR b=q are present (i.e. the two (a,b) values of parity q). In split 01|23, the two blocks are indexed by q, and p determines the diagonal or antidiagonal. Rank four requires exactly one D_{p,q}=1 for each q. In split 03|12 the block index is q XOR p; rank four requires exactly one D in each such diagonal of the p,q array. These conditions force the two ones in D to be in the same p row. Consequently one entire slice is present and the other slice has no full complementary pair. Conversely these conditions give rank two in each block of both planar splits. This proves the equivalence.

There are 2 choices of full slice and 3 choices (absent, first, second) for each of the two complementary pairs in the other slice. Thus exactly 2*3^2=18 even-parity masks have planar rank four. Flipping any one bit gives the identical odd-parity classification. In the opposite split 02|13, each slice is a rectangle; the exceptional masks have rank at most two there. All other masks have some planar rank <=3. Hence every fixed parity relation has some two-plus-two split with <=3 states.

## Theorem 3. Modulo-three charge catalogue

The possible fixed residues on four Boolean ports have 5,5,6 words respectively. Their power sets intersect only at the empty relation, giving 2^5+2^5+2^6-2=126 masks. Residue 0 splits into weight-pair blocks (0,0),(1,2),(2,1), each a rectangle for ANY pair split. Residue 1 follows by complement. Residue 2 is the weight-two subset of the even-parity sector.

By Theorem 2 the only weight-two masks requiring four states on BOTH planar splits are

- R_cross = {1100,0110,1001,0011}, with x0 XOR x2=x1 XOR x3=1;
- R_cross union {1010};
- R_cross union {0101}.

Proof of the last restriction: a full p=0 slice contains 0000 and 1111, impossible at weight two. A full p=1 slice is R_cross. The only possible p=0 weight-two points are the two complementary words 1010 and 0101, at most one of which can be retained by Theorem 2. The pure crossover is affine. Each other mask is a disjunction of this affine crossover and one fully pinned word. The third partition has rank one or two. Thus every mod-three mask has some <=3-state split.

The four-state requirements are exact local representation lower bounds, not computational lower bounds on decision.

## Theorem 4. Guarded affine planar-congestion terminal

Any network with fixed-polarity signed wires and local relations that are affine or planar four-state parity exceptions has an exact algorithm using at most 2^e polynomial(N) work, where e is the number of non-affine exceptional vertices.

Proof: Each such exception has a full affine slice and at most one additional affine slice of dimension <=1 by Theorem 2 (translate odd parity first). For each exception branch on the slice. After fixing these guards, every local relation and signed wire is an affine system. Gaussian elimination decides each joint branch, and a consistent solution directly lifts. Enumerate only guards of non-affine vertices. If e=O(log N), the entire algorithm is polynomial in N. An arbitrarily large pure affine crossover network is tractable despite its apparent geometric congestion.

For the modulo-three exceptions, an explicit one-bit guard t selects p=1-t. The equations x0 XOR x2=x1 XOR x3=1-t are affine; if t=1 the two free coordinates are pinned to the exceptional word. Thus the remaining nonlinear coupling can also be written as two binary implications. This is a specific mixed affine/2-CNF representation; arbitrary such mixtures are NP-complete, so no unconditional elimination of all guards is claimed.

## Theorem 5. Contraction conserves charge, with limitations

If two oriented fixed mod-three regions share h complement seams, their exact projected exterior signature has weight residue r_A+r_B-h mod 3. If they instead have fixed parity and signed seams s_i, exterior parity is r_A XOR r_B XOR (XOR_i s_i). Proof: subtract the sum of internal port weights (one per complement seam) or XOR out the two port copies. Empty output is allowed. The proof is independent of region size.

Two trivalent relations joined over one binary seam have a four-port exterior relation and at most two hub states across the original A|B split. The split is planar if their cyclic port orders are consistent with the embedding. Two four-port relations joined over TWO seams have four remaining ports and stay in the finite catalogue. Across the seam split, Boolean rank of the joined matrix is no larger than the minimum rank of the input matrices (Boolean matrix multiplication with a permutation for sign). This is a local sufficient invariant; the catalogue does not guarantee a favorable pairing compatible with every neighboring region.

Joining four-port objects across only one seam creates six exposed ports. There is no theorem here that such larger signatures can be reduced to bounded-state tetrahedra with polynomial aggregate work.

## Remaining proof obligations

1. Determine which abstract planar four-state masks are realizable by connected native planar cubic exact-one regions with a connected exterior and authenticated cyclic boundary order.
2. Establish whether a global family of favorable pairings and exact guarded affine/matching decompositions exists and can be acquired cheaply.
3. Control total frontier information, number of independent nonlinear exception guards and all acquisition costs, including when every local terminal declines.
4. For quantified use, preserve causal dependencies. Ordinary existential contractions do not imply a strategy-preserving QSAT compiler.
5. Keep unconditional structural proofs separate from any temporary P=NP contradiction hypothesis. No ETH/SETH. P versus NP OPEN.

