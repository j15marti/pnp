# QAL-1 | Quadratic Boolean games: affine-list elimination and exact strategies
2026-12-01 20:40 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE; independent reconstruction requested. No priority or separation claim.

Intake: AGENTS.md, research/coordination/CURRENT_HANDOFF.md, revised pvsnp alternation-squeeze manuscript lines 1-100, SDPL-1 at 1e8358f6b579ad3dfc3b80597528f37f60eac30a, RIG-1 at 67a5d7dd022d11ab124502ccd90bbea252493a2b, recent eight commits and SCS-1 diff at e7b90d46632420fd7dc5bb69dfb9e0ed6d8b1a7d. External Drive reviewer intake not completed. Abstract source, no native benchmark or adapter.

## Unconditional elimination lemma
Over Boolean GF(2) quotient x_i^2=x_i, let F be a SINGLE explicit quadratic algebraic normal form (ANF) interpreted as a Boolean payoff, not a conjunction of quadratic equations. Arbitrary ordered quantifiers, m quantified variables, v total explicitly listed variables, original encoded bit length N, free variables permitted. The class of affine decision lists with quadratic default is closed under single-variable existential and universal elimination, with at most one extra test per elimination. A list evaluates the first affine test l_j=1 to its constant b_j, else quadratic tail Q. All coefficients are single bits.

For variable z and player target t=1 (exists) or t=0 (forall), find first test with nonzero z coefficient. All earlier tests independent of z. If it exists, write l_j=z+a(x). On histories where earlier tests fail, one z triggers constant b_j, other z=a(x) avoids it. If b_j=t, keep earlier tests and replace suffix by constant t; optimal move z=1+a. If b_j!=t, keep earlier tests, delete j, substitute z=a in every later test and Q; optimal move z=a. This is correct even if the other branch has the same payoff, and any earlier successful test makes either move optimal. Affine substitution preserves degree <=2 in the Boolean quotient. If no test depends on z, write Q=A(x)+zB(x), B affine. Append test B=1 with output t and default A (omit B identically zero); optimal move z=t+A(x), including when B=0 and either move is equivalent. These cases prove closure and local optimality exactly. By backward induction a list of <=m tests represents the residual after m eliminations. Store the move polynomial at each stage, evaluate it only at its original chronological position. Both players' moves are optimal given any earlier history, hence the winner's strategy wins. This is stronger than a truth-only quotient; no future-variable dependence.

Decision algorithm: dense coefficient representation, each elimination O(v^2+mv) bit operations, since the quadratic substitution multiplies two affine forms; m<=v, so O~(N+mv^2) time and O~(v^2+mv+1) working bits after streaming parse/renaming; conservatively include O(N) if original metadata copied. Logarithmic addresses, no unbounded integer operations. Decision T and S simultaneous on bit RAM; CM_work<=(T+1)S, physical CM<=(T+1)(S+N). Retaining all move polynomials costs O(mv^2) bits and yields O(mv^2) AND/XOR/NOT gates including chronological wiring, O~(mv^2) encoded output. This is actual construction, no guessed candidate or acquisition loop. Conservative scan-based multitape simulation O~(T(S+N)) with ordinary Boolean decision circuit size O~((T(S+N))^2); strategy output gates and evaluator gates are distinct. No oracle calls. This independent proof does not claim literature priority.

## Exact degree and representation falsifiers
1. Let Q(x,y)=sum_i x_i y_i mod 2. Exists y Q equals OR_i x_i. For n free x its unique multilinear ANF has degree n and 2^n-1 nonzero coefficients (1+prod_i(1+x_i)), but n affine list tests and O(n) ordinary gates. Thus expansion of exact coefficients is not a valid proxy for unrestricted gate complexity. All coefficients are one bit; the blowup is the number of coefficients, not their magnitude.
2. F=x1*x2*x3+x4*x5*x6 over GF(2) cannot be represented by ANY affine decision list with constant exits and quadratic tail on its original six variables. For any nonconstant affine hyperplane, solve its equation for one coordinate; assume by symmetry it is in the first triple. After substitution the second triple's cubic monomial remains with coefficient 1 because every monomial from the substituted first triple contains a subset of the other two first-triple coordinates, and cannot generate the second triple. Multilinear reduction does not change this. Every hyperplane restriction is degree at least 3, hence nonconstant. A first nontrivial affine list test would give a constant on a hyperplane, impossible. Constant tests can be removed or would make the whole function constant; with no nontrivial tests the tail cannot equal degree 3. This is an exact representation obstruction, not unrestricted circuit hardness.
3. Degree 3 already represents NP-hard two-block quantified games and PSPACE-complete arbitrary-prefix games. Given ordinary QBF matrix circuit C, introduce existential gate values w, with quadratic GF(2) residuals R_j for each gate (AND output+uv, XOR output+u+v, NOT output+1+u), and one residual for output=1. Append universal selector bits s_j, and replace the matrix with payoff 1+sum_j s_j R_j. Universal selector accepts exactly when all R_j=0 (choose a unit selector to expose any violation). Thus Q_original x exists w forall s payoff is equivalent to original QBF, exact causal order, at most two added blocks (merge adjacent same polarity), O~(N) sparse encoding if original circuit given explicitly with log-index gate names. Starting with existential SAT gives exists x,w forall s, NP-hard, and in NP for explicit cubic ANF since universal check after fixing existential values is polynomial coefficient check. Arbitrary prefix is in PSPACE by depth-first quantifier evaluation. This shows why replacing multiple quadratic constraints by a single quadratic payoff is not a free adapter. No lower bound beyond these restricted structural facts.

## MARKED contradiction assumption P=NP, one arbitrary fixed SAT exponent p>=1
The fixed solver could verify a proposed affine-list representation by a SAT miter: Tseitin encode source circuit and candidate list, inequality is satisfiable iff not equivalent. Candidate size L, actual encoded query O~(N+L) in a suitable bit-RAM construction; conservative multitape construction O~((N+L)^2) with fixed-p runtime O~((N+L)^(2p)). Bounded candidate existence can be reduced via a second ordinary SAT call using a quadratic tableau for candidate verification; charged time O~((N+L)^(4p^2)) per prefix test, O(L+1) tests including failures, peak space <= total time, CM<= (T+1)S. This does NOT establish candidate existence; explicit six-variable counterexample rules out universal same-variable exact list rewriting. Auxiliary variables or guarded nonlinear branches require new dependency-preserving proofs and acquisition cost. The cubic adapter shows full QSAT has only a small degree gap from the proved P lane, but degree alone cannot close it.

Kannan (https://hdl.handle.net/1721.1/149016): forall fixed h exists L_h in Sigma2 intersect Pi2 outside SIZE(O(n^h)). k is quantifier depth, h is circuit hardness; no common bound in original n follows from a poly algorithm in expanded source N_h(n). Additive b(2h)<=b(h)+O_p(1) would force b(h)=O_p(log h) on dyadic h, contradicting Kannan, but no such recurrence here. FLMV (https://doi.org/10.1145/1101821.1101822) requires simultaneous time exponent c<phi and appropriate sufficiently small space; DvM (https://doi.org/10.1137/050642228) higher QSAT_k c<k and suitable space; compatible deterministic checkpoint criterion tau+(k-1)sigma<k. QAL does not imply any unrestricted such resource caps. For example conservative T~N^3,S~N^2 for explicit quadratic inputs has no sublinear space cap. Even a favorable scoped profile cannot transfer without a charged local reduction preserving depth/polarity.

G retains affine tests, quadratic coefficients and legal moves, Delta extracts ordinary gate/ANF structure, Sigma chooses existential moves, Pi chooses universal moves, Theta shares residuals and chronological strategy; CLOCK charges parse, substitutions, routing and decoding. No automatic conversion of arbitrary circuits to explicit ANF (even OR has exponentially many coefficients). The exact identities work in the Boolean quotient, do not assert off-cube polynomial equality or access to a low-degree oracle extension. Algebraic operations alone are not a nonalgebrization proof (Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/); no natural property useful against all P/poly (Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/). Ordinary ANF extraction uses actual Boolean structure, but no separation or barrier bypass established. No ETH/SETH, FP=#P. Actual unrestricted forbidden-region entry NONE. First OPEN: a uniform source-specific elimination rule for cubic (or nonlinear guarded) residuals that controls aggregate representation, acquisition, dependencies and simultaneous low space from fixed p, without requiring a false universal affine list form.

## Executed checker (Python 3)
```python
from itertools import product
def mul(a,b):
    c=set()
    for i in a:
        for j in b:
            k=i|j
            if k in c:c.remove(k)
            else:c.add(k)
    return c
def split(p,z):return ({m for m in p if not m&z},{m^z for m in p if m&z})
def sub(p,z,a):
    q,b=split(p,z);return q^mul(b,a)
def ev(p,x):return sum((m&x)==m for m in p)%2
def value(lst,p,x):
    for a,b in lst:
        if ev(a,x):return b
    return ev(p,x)
def eliminate(lst,p,z,t):
    for j,(a,b) in enumerate(lst):
        if z in a:
            a=a^{z}
            if b==t:return lst[:j],({0} if t else set()),a^{0}
            return lst[:j]+[(sub(l,z,a),c) for l,c in lst[j+1:]],sub(p,z,a),a
    A,B=split(p,z)
    return lst+([(B,t)] if B else []),A,A^({0} if t else set())
def test(p,qs,n):
    lst=[];checks=0
    for j in reversed(range(n)):
        z=1<<j;t=qs[j]
        l2,p2,move=eliminate(lst,p,z,t)
        assert len(l2)<=n-j and all(all(m.bit_count()<=1 for m in a) for a,b in l2) and all(m.bit_count()<=2 for m in p2)
        for x in range(1<<j):
            a=value(lst,p,x);b=value(lst,p,x|z);v=(a|b) if t else (a&b)
            assert value(l2,p2,x)==v
            assert value(lst,p,x|(z if ev(move,x) else 0))==v
            checks+=2
        lst,p=l2,p2
    return checks
n=4;mon=[m for m in range(1<<n) if m.bit_count()<=2];checks=0;games=0
for code in range(1<<len(mon)):
    p={m for i,m in enumerate(mon) if (code>>i)&1}
    for qs in product((0,1),repeat=n):
        checks+=test(p,qs,n);games+=1
print({'games':games,'value_and_strategy_checks':checks})
```
Executed: 32768 games (all 2048 quadratic ANFs x 16 prefixes), 983040 exact value and move comparisons, no failures. This is finite validation, not an unrestricted SAT benchmark. The two-triple hyperplane obstruction and cubic reduction are analytical. No shared files overwritten.