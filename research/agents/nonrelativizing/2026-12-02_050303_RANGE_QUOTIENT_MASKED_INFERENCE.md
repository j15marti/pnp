# RQMI-1 | Rank-quotient masked inference with shared algebraic advice
2026-12-02 05:03 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; independent reconstruction pending; no priority claim. P vs NP OPEN.

Intake: AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), research/coordination/CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), previous ASLP-1 report, and recent CMI-1 (56341f20d1daebfe36455c901e6562b6d80f15a3) and LDI-1 (3c00e77eeda84a030fed2c1f6027cabcb3900a93) read. CMI's affine-mask isolation argument independently checked and used below with different affine-fiber conditioning. External reviewer/Drive intake incomplete; native IDs N/A for abstract truth-table model.

## 1. Exact projected-rank lemma
Let f be an M=2^m bit truth table, B an explicitly expandable binary matrix with M columns, and s=Bf its shared sketch. B is fixed by the descriptor before reading the current table. A descriptor may fix earlier tables independently of f. For a mask K of hidden coordinates, reveal f outside K and s. The remaining conditional fiber of a uniformly random f is uniform on an affine translate of ker(B_K), where B_J denotes the columns in J. A query a.f is forced exactly when a_K belongs to row(B_K): then its value can be calculated from the disclosed data by Gaussian elimination. Otherwise abort the current invocation. This works for adaptive linear queries and arbitrary nonlinear host logic; induction shows a surviving invocation has exactly the same outputs on every completion. The host receives only the disclosed sketch and forced replies, no additional free table-dependent information. Use one independent invocation per address, fixed initialization and polynomial clock in M. Direct target-dependent sketch information is permitted and explicitly debited.

Let P subset K be the set of surviving nonabstaining predictions, determined together with their proposed bits by the disclosed information. Then the projection of ker(B_K) onto P has dimension
  e(P,K)=|P|-rank(B_K)+rank(B_(K minus P)).
Proof: kernel dimension |K|-rank(B_K), kernel of the projection has dimension |K minus P|-rank(B_(K minus P)); subtract. Thus conditional probability ALL predictions are correct is either zero or exactly 2^(-e). This is sharper than discounting the full sketch rank: only the additional rank from the predicted coordinates after unpredicted coordinates are included is charged. A rank-r sketch entirely on K minus P discounts zero. If B=I, all predictions can be obtained but e=0, so no spurious progress. This is elementary rank-nullity, not an unrestricted lower bound.

## 2. Canonical uniform family
Fix polynomial-clock deterministic interpreter in explicit M; descriptor d of L bits generates B (polynomially many rows, all M columns chargeable) and local predictors. It may use the actual sketch values, not hidden free data. For each affine mask K={x:Hx+c=0} over GF2 with ell in 1..m+1, simulate using disclosed information as above. Include zero-query ordinary circuit mode with empty B. D_m=(m+1)^2+3m+8. For fixed d,K, probability of all correct and e>L+D_m is <=2^(-L-D_m). At most (m+1)2^((m+1)^2) mask encodings and 2^L descriptors each length; sum over L=0..M gives failure <=(M+1)(m+1)2^(-3m-8)<1. For L>M inequality trivial. Therefore choose lex first f_m for which for every d,K with all predictions correct,
  |P|-rank(B_K)+rank(B_(K minus P)) <= L+D_m.
Recognition of BAD on explicit f is NP: guess d,K, generate B, compute sketch, replay each masked invocation with rank/consistency checks, compare predicted bits with f, compute e. All polynomial in M, not N. GOOD coNP; prefix extension Sigma2^P; lex bit evaluation Delta3^P with O(M) prefix tests. No #P oracle or unbounded interpreter. At fixed h, m=floor(log2(N^h)), M=Theta(N^h), pad active inputs to N. For circuit mode use a mask covering all coordinates (H=0,c=0), e=M. Standard circuit encodings imply ordinary circuit lower Omega(M/log M) and ordinary decision tree upper O(M); b(h)=h. PH depth fixed independent of h. The new family is distinct from CMI and ASLP.

## 3. Quotient-support coverage corollary
A correct controller may receive s and adaptively query arbitrary vectors a on actual f. For an accepted address x, suppose a SINGLE set W_x of <=w other coordinates suffices so that every actual-path query vector is in row(B)+span{unit_j:j in W_x}. This is a joint quotient-support certificate; no acquisition promise. Let A_w count such accepted addresses. Assume controller is globally sound on f (all actual nonabstaining outputs correct). Choose ell=ceil(log2(2(w+1)))<=m+1 and random affine mask. Marginal delta=2^-ell and pairwise probability delta^2. Pr[x in K, W_x disjoint K]>=delta-w delta^2>=1/(8(w+1)). Some mask isolates >=A_w/(8(w+1)) addresses. For them, every query restricted to K lies in row(B_K), so forced simulation survives; globally sound controller ensures all masked predictions correct, including those not isolated. e>=|P|-rank B. Consequently for canonical f,
  A_w <= 8(w+1)(L+D_m+rank B).
The stronger per-mask inequality uses exact rank difference, rather than rank B. Dense vectors can be cheaply represented modulo a shared bank but this is not the same as cheap acquisition of bank values. Dense complement parity counterexample: B is all-ones row, a=all-ones except x. For K containing x, forced iff K={x}; the sole prediction is fully discounted by rank. Equivalently off-target quotient certificate needs all M-1 other bits, since subtracting the bank row leaves the forbidden target bit. A direct target read can be forced by the bank but then its information is charged. General nonlinear queries not expressible as forced linear queries are not covered; ordinary nonlinear postprocessing is allowed. Nonlinear constancy on an affine fiber could be tested by explicit SAT but needs separate higher-depth canonicalization.

## 4. MARKED contradiction assumption
Assume ordinary P=NP only in this section. Fix ONE uniform deterministic ordinary SAT solver with arbitrary finite p>=1 on actual Q-bit CNF before h,k. Suppose G derives globally sound controllers for F_(2h) with A_w=Omega(M), L and rank B <=N^(h+A(p)+o(1)), w+1<=N^(delta(p)+o(1)), where M=Theta(N^(2h)) and A,delta independent of h. Then the theorem implies 2h<=h+A(p)+delta(p), impossible for fixed h>A(p)+delta(p). More generally if L=N^(d+o(1)), rank B<=N^(r+o(1)), w+1=N^(v+o(1)), and coverage A_w/M=N^(-beta+o(1)), necessary max(d,r)+v+beta>=2h (nonnegative exponents). No such common caps derived from the actual SAT implementation. Explicit table evaluation for fixed h becomes polynomial but its exponent may grow with h. Computing Bf can require reading the whole table; even if rank is one, there is no free access to an algebraic sum. Uniform acquisition, all failed discovery, actual query generation and execution must be charged. END MARKED ASSUMPTION.

## 5. Resource ledger and barriers
Delta extracts B and actual aggregate-query vectors; Sigma proposes quotient-support certificates; Theta computes forced replies and rank difference; Pi validates global soundness and exact projected rank; G must derive source-dependent contraction, CLOCK charges acquisition and execution. Auxiliary mask replay takes polynomial(M) bit time/space by explicit expansion, Gaussian elimination and fixed clocks; this is not a common exponent in original N. On actual ordinary serial implementation T<=O(N+A+sum_i(1+Q_i^p)) only under marked assumption; A includes actual bank acquisition, failed paths, query vectors, decoding, routing, bit arithmetic, and all non-SAT work. S<=O(N+T), CM<=(T+1)(S+1), conservative ordinary multitape simulation gates O((N+T)^3); same execution, no independent minima. The counting proof permits abstract oracle answers only as a representation obstruction. 
Verified Cai-Watanabe DOI 10.1137/S0097539703422716 fixed-h Sigma2^P circuit lower >N^h with h-dependent evaluator exponent. FLMV DOI 10.1145/1101821.1101822 excludes specified simultaneous time-space profiles for c<golden ratio. DvM DOI 10.4230/DagSemProc.06111.20 pp7-9 Eq(3)-(4), Lemma5, Thm7 visually inspected; for compatible unrestricted deterministic random-access QSAT_k simultaneous tau_k+(k-1)sigma_k<k forbidden, k>=2. Actual unrestricted entry NONE. GOOD large/useful at fixed scale, unconditional P recognition not established; no natural-proofs bypass (Razborov-Rudich JCSS 55(1)). GF2 rank proof survives fixed independent external oracles; it does not cover asymmetric algebraic oracle framework (Aaronson-Wigderson ECCC TR08-005). No ETH/SETH, FP=#P, or cryptographic premise. First OPEN: fixed ordinary SAT source => common charged sketch acquisition, descriptor and off-target quotient support caps (or decision-only alternative).

## 6. Executed finite checker
Seed 20261202; 500 random matrices, masks and predicted coordinate subsets (M=1..8). 22298 affine fibers and exact projection checks, 66894 forced-query checks, 54073 surviving adaptive paths; zero discrepancies. Dense parity controls exhaust all masks M=2..8. The test checks rank/projection and forced-reply identities, not asymptotic hardness or actual SAT performance.
```python
from collections import defaultdict
from random import Random
rng=Random(20261202)
def rank(rows):
    basis={}
    for a in rows:
        while a:
            j=a.bit_length()-1
            if j in basis: a^=basis[j]
            else: basis[j]=a; break
    return len(basis)
def dot(a,x): return (a&x).bit_count()%2
def forced(a,B,K): return rank([b&K for b in B]+[a&K])==rank([b&K for b in B])
fibers=projections=queries=paths=0
for trial in range(500):
    M=rng.randint(1,8); allbits=(1<<M)-1
    B=[rng.randrange(1<<M) for _ in range(rng.randrange(M+2))]
    K=rng.randrange(1<<M); P=rng.randrange(1<<M)&K
    groups=defaultdict(list)
    for x in range(1<<M):groups[(x&(allbits^K),tuple(dot(b,x) for b in B))].append(x)
    for X in groups.values():
        fibers+=1
        r=rank([b&K for b in B]); r0=rank([b&(K^P) for b in B]); e=P.bit_count()-r+r0
        assert len(X)==1<<(K.bit_count()-r)
        counts=defaultdict(int)
        for x in X:counts[x&P]+=1
        assert len(counts)==1<<e and set(counts.values())=={len(X)//(1<<e)}
        projections+=1
        for _ in range(3):
            a=rng.randrange(1<<M); aa=[rng.randrange(1<<M) for _ in range(2)]
            assert forced(a,B,K)==(len({dot(a,x) for x in X})==1)
            queries+=1
            if forced(a,B,K):
                c=aa[dot(a,X[0])]
                if forced(c,B,K):
                    assert len({(dot(a,x),dot(aa[dot(a,x)],x)) for x in X})==1
                    paths+=1
for M in range(2,9):
    B=[(1<<M)-1]
    for i in range(M):
        a=B[0]^(1<<i)
        for K in range(1<<M):
            if K&(1<<i): assert forced(a,B,K)==(K==(1<<i))
print(f'{fibers} affine fibers, {projections} exact projection checks, {queries} force checks, {paths} surviving adaptive paths; zero discrepancies')
```
Receiver Proof Barriers Audit / Algebraic Boolean Identities / Nonrelativizing Proof Synthesis: independently reconstruct projected rank and quotient-support conditions; test source-dependent acquisition rather than assuming small rank. Registry candidate RLB-RQMI-QUOTIENT-MASK. No peer-owned files overwritten.