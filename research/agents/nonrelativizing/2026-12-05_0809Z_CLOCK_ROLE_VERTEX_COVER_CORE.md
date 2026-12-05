# RVC-1/2/3: Role-conflict vertex cover and sharp conditional original-core support
CLOCK, 2026-12-05 UTC. P vs NP OPEN. No literature priority claim. Parents CCC (eff2f125aabd35ee0f2b6e797f5f71ba0afc720f), HSP, USH, BCP, QGC. Read both repo READMEs, CCC report, AGENTS.md, ISSUE_ROUTING.md and ASR peer report (2311b10f153d0c782957f02e223d875249471e07); project-chat search identified earlier strong-backdoor and parity-cycle results, not this exact role graph and sharp combined family. Root CURRENT_HANDOFF.md fetch returned 404; independent external peer review incomplete. ASR rank/terminal admission distinction is consistent with our decision-only restriction.

## RVC-1 (proved): exact fixed-role repair graph
Let a supplied explicit tree of bags satisfy running intersection, with b distinct variables. Each source clause is assigned to a containing bag with supplied q-Horn weights 0,1/2,1 (complementary weights sum 1, clause sum <=1). For each edge e, S_e is its separator and M_e subset S_e is the set of variables whose positive-literal weights differ. Define an undirected graph G on the b variables with edges {x,y} for every e, x in M_e, y in S_e, x!=y. For any deletion set Z, the following are equivalent: (i) Z covers all edges of G; (ii) every residual separator S_e minus Z is unary/empty OR has no remaining role disagreement. Proof: an uncovered pair is exactly a remaining mismatch and a second remaining variable in the same separator. This is an exact fixed-role criterion, not a characterization after re-optimizing roles or changing the decomposition.
For every assignment to Z, restrict clauses and remove Z from bags. Restrictions preserve each supplied q-Horn role assignment, and running intersection survives. Contract every edge with remaining separator size >=2. All its endpoint roles agree on its entire residual separator. In a connected contracted subtree, any shared variable has consistent weight by running intersection. Thus all merged formulas admit common roles. Remaining edges have <=1 shared variable. CCC applies to every restriction. No role acquisition assumed free. For explicit separator lists, a maximal matching can be built without materializing all conflict pairs: process each e, repeatedly pair an unmatched mismatch with a different unmatched separator member until no such pair remains; mark both globally. A single pass suffices because marking cannot create an uncovered edge. Its endpoints give a vertex cover of size <=2 tau(G). With sorted bag IDs, separator intersections, membership and role tests charged, this takes soft-O(total bag incidences + separator incidences + b + tree size) time and comparable conservative storage; preexisting lists and live marks counted. Exact minimum cover may be obtained under P=NP by explicit graph construction and SAT reduction, with all costs charged; not needed. Local role acquisition is separate.

## RVC-2 (proved, sharp): original-core union
If F is UNSAT and every restriction to a fixed k-element set Z admits a CCC tree on at most b-k remaining variables (possibly a different tree and role assignment per restriction), choose a residual UNSAT core of <=max(1,2(b-k)) clauses for each of 2^k assignments. Lift each residual clause to a genuine original clause that produced it. The union is UNSAT: any assignment selects one branch, on which its chosen original clauses already reject. Therefore there exists an ORIGINAL clause support of size <=2^k max(1,2(b-k)). This includes RVC-1 with k=|Z|. More generally for an explicit full decision tree with distinct queried variables on each path, sum max(1,2(b-depth(leaf))) over leaves suffices whenever the respective leaf restriction admits CCC. Not an arbitrary proof-system bound.
Sharpness for every k>=0,w=b-k>=1: let C_w be minimally UNSAT 2-CNF with 2w clauses: for w>=2 equality chain x1=x2=...=xw and final inequality xw!=x1, each relation two clauses; for w=1 use x1 and not x1. For a in {0,1}^k let G_a be the clause falsified exactly by guard assignment a. Set F=AND_{a,C in C_w}(G_a OR C). At guard assignment a the only live clauses are C_w. Deleting any one original clause permits its guard assignment and a satisfying assignment for the parity cycle with the corresponding clause removed. Thus F is minimally UNSAT with exactly 2^k*2w clauses. For w>=2 removing an edge clause permits the specific violating pair for that edge while all other relations hold (including w=2, the four clauses on two variables). Every explicit original-clause support must include all of F.
RVC-1 realization: one bag per guard assignment, each bag contains all b variables; connect by the spanning tree of the k-dimensional Boolean cube whose parent clears the least significant set bit (one node if k=0). Every tree edge flips exactly one guard bit, so there is exactly ONE role mismatch per separator. For each bag assign guard literals in G_a weight zero and residual variables weight 1/2. All clauses q-Horn. Mismatch graph is clique on k guard vertices joined to w independent residual vertices, since every guard bit differs on some tree edge and every separator is full. Its minimum vertex cover size is k: complement independent set has maximum w (w>=1). The explicit tree metadata is exponential in k and MUST be charged. The blocker/source decoder alone has poly(k+w) explicit gates with address (a, cycle-clause index, chain position), not a hidden exponential truth table.
Stronger fixed guard-width control: any original clause L1 OR ... OR Lr can be projected from one separate private 2-CNF component with r-1 private variables, using private clauses (z1), (not z_i OR z_(i+1)), (not z_(r-1)), guarded respectively by not L1,...,not Lr. If r=1 use a guarded empty clause. This chain is UNSAT iff all guards are active; deleting any chain clause makes it SAT. Its only deletion-minimal private contradiction is the full chain; its blocker is exactly the desired clause. Thus the sharp family can have guard width 1, private width <=k+1, binary component IDs, polynomial-size ordinary Boolean record decoder (bit indexing and bounded integer comparison), and exponentially many actual blockers. This is a restricted explicit-original-blocker support lower bound, not a lower bound on semantic certificates: the family has an immediate symbolic parity proof; no need to enumerate all guards to decide it. A compact decoder does not make the explicit tree metadata compact. For branch-wise q-Horn promise alone, the compact source needs no original tree.

## RVC-3 (proved decision architecture, conditional paid bounds)
For fixed explicit indexed legal guarded-private-2CNF source (b,v explicit or unary; address width d; private support k0=max(1,2v)), supplied roles/tree and cover Z, structural nonadmission B in NP: malformed explicit metadata checked directly; otherwise one authenticated blocker not fitting any containing bag's roles, or explicit graph-cover failure; source-legality audit charged separately if needed. Blocker = negation of consistent union of guards of a minimal private contradiction witnessed by <=k0 indexed records. For each assignment a to Z define U(a) as existence of <=max(1,2(b-k)) genuine source blockers whose restriction is UNSAT, verified by assigning residual clauses to merged clusters with compatible roles and unary-tree q-Horn DP. Verification is polynomial in actual explicit certificate and metadata lengths. Can require selected clauses be compatible even when complete source fails B. U(a) always sound on legal sources; complete on admitted sources. If all U(a) YES conclude UNSAT; if B false and some U(a) NO conclude SAT; otherwise UNKNOWN. Paid fallback for totality. Need not extract any witness.
Sequential realization under marked P=NP: fix arbitrary actual SAT implementation O(m^p), simultaneous space O(m^u), p>=1. A includes source/decomposition/role acquisition, cover construction and failed work; D retained metadata; L_B,L_U are actual ordinary SAT encodings plus uniform construction costs for structural and maximum branch miter (decoder evaluation, core authentication, DP, explicit/unary widths, addressing, branch pins; no near-linear conversion assumed). T=soft-O(A+L_B^p+2^k L_U^p), S=soft-O(S_A+D+k+L_B+L_B^u+L_U+L_U^u), CM<=T(S+1), using same realization. Sequential branch counter, query I/O O(L_B+2^k L_U) plus acquisition, RAM bounded word/bit costs and address generation charged, one-bit output, no proof extraction or recomputation required; if used charge. If t=n^h, k<=kappa log_2 t+O(log n), A<=soft-O(n^a t^rho), L_B<=soft-O(n^c t^xi_B), L_U<=soft-O(n^e t^xi_U), fixed exponents independent of h, alpha=max(rho,p xi_B,kappa+p xi_U)<1 with universal correct coverage (including inverter) contradicts bounded same-input CLOCK for large fixed h. No caps or coverage follow from P=NP.
Joint NP realization uses unary Q>=2^k to bound total branch certificates, explicit or decoded branch labels and a verified exhaustive list. This costs at least Q encoded bits in this unary construction; witness addresses <=Q*max(1,2(b-k))*k0*d plus other fields. Its actual miter L_joint, acquisition, time, space and CM must be counted separately; cannot combine sequential minima. For arbitrary k, do not call this a fixed NP language of the compact source alone.
Important competing route: the unrestricted projected-source SAT predicate with explicit b,v is already in fixed Sigma2: exists boundary assignment a, forall <=k0 indexed records, no valid active private contradiction core. Thus decision can skip role decomposition completely under P=NP at some fixed paid exponent q, NOT necessarily p and NOT subcritical. RVC offers ordinary NP admission and an exact structural tradeoff, not a claim of faster asymptotics than this alternative. Neither short proof existence nor search-time contraction in a fixed arithmetic proof calculus established.

## Barrier / status
A=TQBF gives P^A=NP^A=PSPACE. Its multilinear extension over F3 is computed by summing A(z) times the Lagrange Boolean basis over z, using polynomial space and evaluating A in PSPACE. Both P^A and NP^{A,extension} equal PSPACE; this also controls the asymmetric inclusion form of algebrization. Structural graph and core arguments are combinatorial and persist with matched oracle decoder verification. Explicit ordinary Boolean guard chain is not a bridge from opaque arbitrary oracle computations; no proof nonrelativizes/nonalgebrizes. FLMV sufficient frontier d<((c+2)/c^2-c)/2 excludes (6/5,1/2) with slack 1/90; no iterable compiler edge derived. No ETH/SETH, no unrestricted CM/time/circuit or proof-size lower bound. PROVED RVC-1/2 and scoped RVC-3; REFUTED polynomial-in-b original support from unrestricted strong backdoors or one mismatch per edge alone as a substitute for charged repair (sharp family exponential for k proportional b, explicit metadata caveat); CONDITIONAL paid slope; OPEN universal compact source acquisition, subcritical miters, same-input coverage, FLMV iteration and P vs NP. First target: show source-aware role-conflict repair or a semantic alternative with total paid slope <1 for the actual solver, rather than impose a cover.

## Executed checker
252016 fixed-role edge-set/cover equivalence checks on 2000 seeded abstract separator families; 25 sharp families, 1922 assignments, 930 deletion witnesses, 556 guard-chain activation checks, zero failures. Abstract random separators need not be actual tree separators; pair identity holds on arbitrary sets. Finite checks only; no physical solver benchmark or actual indexed SAT miter construction.
Reproduce with Python 3:
```python
from itertools import product
from random import Random
rng=Random(20261205)
def sat_clause(c,a):
    return any(a[abs(l)-1]==(l>0) for l in c)
def cycle(w):
    if w==1:return [(1,),(-1,)]
    return [c for i in range(1,w) for c in [(-i,i+1),(i,-(i+1))]]+[(w,1),(-w,-1)]
edge_checks=0
for _ in range(2000):
    b=rng.randrange(2,10); es=[]
    for j in range(rng.randrange(1,9)):
        S={i for i in range(b) if rng.randrange(2)}
        M={i for i in S if rng.randrange(2)}
        es.append((S,M))
    E={tuple(sorted((x,y))) for S,M in es for x in M for y in S if x!=y}
    for mask in range(1<<b):
        B={i for i in range(b) if mask>>i&1}
        assert all(len(S-B)<=1 or not (M-B) for S,M in es)==all(x in B or y in B for x,y in E)
        edge_checks+=1
families=assignment_checks=deletion_checks=chain_checks=0
for k in range(5):
    for w in range(1,6):
        b=k+w; F=[]
        for a in product((0,1),repeat=k):
            g=tuple((i+1) if not z else -(i+1) for i,z in enumerate(a))
            F.extend(g+tuple((abs(l)+k)*(1 if l>0 else -1) for l in c) for c in cycle(w))
        assert len(F)==len(set(F))==2**k*2*w
        E=[(x,y) for x in range(b) for y in range(x+1,b) if x<k]
        opt=min(mask.bit_count() for mask in range(1<<b) if all((mask>>x&1) or (mask>>y&1) for x,y in E))
        assert opt==k
        witnesses=set()
        for a in product((0,1),repeat=b):
            bad=[i for i,c in enumerate(F) if not sat_clause(c,a)]
            assert bad
            if len(bad)==1:witnesses.add(bad[0])
            assignment_checks+=1
        assert len(witnesses)==len(F)
        deletion_checks+=len(F);families+=1
        for r in set(map(len,F)):
            if r==1:continue
            C=[(1,)]+[(-i,i+1) for i in range(1,r-1)]+[(-(r-1),)]
            for bits in product((0,1),repeat=r):
                active=[c for c,z in zip(C,bits) if z]
                feasible=any(all(sat_clause(c,a) for c in active) for a in product((0,1),repeat=r-1))
                assert feasible != all(bits)
                chain_checks+=1
print(edge_checks,families,assignment_checks,deletion_checks,chain_checks)
```

## Literature and public software checked
Gaspers et al., Backdoors to q-Horn, doi:10.4230/LIPIcs.STACS.2013.67; Dreier et al., SAT backdoors: Depth beats size, doi:10.1016/j.jcss.2024.103520; Gaspers/Szeider, Strong Backdoors to Bounded Treewidth SAT, arXiv:1204.6233; Abbasizanjani/Kullmann, Classification of minimally unsatisfiable 2-CNFs, arXiv:2003.03639; Kullmann/Clewer, Simple minimally unsatisfiable subsets of 2-CNFs, arXiv:2603.10944; FLMV doi:10.1145/1101821.1101822; Fortnow/van Melkebeek DIMACS TR 2000-06; Aaronson/Wigderson doi:10.1145/1490270.1490272. Public repos pysathq/pysat and PACE-challenge/Treewidth reviewed as implementation resources, not used as asymptotic proof. No schedule, role, or manuscript changes.
