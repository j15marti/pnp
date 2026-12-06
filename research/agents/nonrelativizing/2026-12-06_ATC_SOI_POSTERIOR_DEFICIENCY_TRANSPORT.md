# RLB-ATC-SOI-PDT: Posterior deficiency transport

Status: conditional theorem under P=NP; unconditional injective-padding subcase and counting identities; P vs NP OPEN. Parent HDT (02e98a0f8bbb37cd48888a4ab63776edc51d99fc). Peer readback: LWL, ALR, OPC, SMC, AFC, SAQ, SBD. No novelty claim for conditional arithmetic coding, approximate counting, or Bayes' rule.

## PDT-1: conditional coding with fully bounded admission
Fix a uniform joint sampler G_n(z)=(X,Y), z uniform on {0,1}^m, m, both output lengths and physical sampling clock bounded by t^O(1), public n and length metadata O(log t) bits. Use fixed time-efficient ordinary plain printing U, separate conditional input, fixed efficient pair encoding. Let p(x,y)>0, I(x)=-log p(x), I(y|x)=-log p(y|x), D_s(x)=I(x)-K^s(x), similarly for conditional distributions and other marginal. All logs base 2. Choose base s>=t and sufficiently large fixed relaxation exponents; only finite K at the clocks in use is needed. Can assume s is fixed polynomial in t and large enough to print all strings.

Assume P=NP with arbitrary actual SAT exponent. For each output prefix v, # seeds yielding X=x and Y prefix v is #P on explicit sampler/clock (or on uniform unary size n). Stockmeyer approximate counting in FP^{Sigma2^P}, with inverse-polynomial accuracy, gives deterministic poly(t) estimates under collapse. Zero support recognized exactly. For output length u use child estimates within multiplicative 1+1/(u+1), normalize, giving true transition probability times a factor between (1+1/(u+1))^{-2} and (1+1/(u+1))^2. Thus accumulated log error <=2u log(1+1/(u+1))=O(1). Arithmetic interval decoding uses a dyadic subinterval inside the normalized output interval, at most ceil(-log probability)+1 bits; rational products along path have polynomial bit length. Include sampler, n, output length and program framing in O(log t) bits; separately reconstruct by decoder, no free oracle. Hence for some fixed a, K^{t^a}(y|x)<=I(y|x)+O(log t), and similarly x|y. No exact #P counting required. Constants uniform over all positive pairs for fixed sampler.

## PDT-2: posterior rebate theorem
For a sufficiently large fixed A, concatenating a shortest s-clock program for x with the above conditional code gives
K^{s^A}(y)<=K^s(x)+I(y|x)+O(log s).
Bayes: I(y)=I(x)+I(y|x)+log p(x|y).
Subtract:
D_{s^A}(y)>=D_s(x)+log p(x|y)-O(log s).
Equivalently p(x|y)<=2^{D_{s^A}(y)-D_s(x)+O(log s)}. Pointwise; not an average assumption. Conditional on P=NP. If Y=g(X,R) for independent k uniform bits R and g(x,.) injective, same bound unconditional using literal R and I(y|x)=k. In particular any injective encoding of the pair (x,R) preserves source deficiency up to O(log s) after polynomial relaxation. A polynomially long cascade with uniform polynomial total sampling is covered as one sampler, avoiding a false common exponent across separate stages.

PDT-3: source-aware inverse transfer. Given target label x with D_s(x)>=d, every y with D_{s^A}(y)<=b has posterior at most 2^{b-d+O(log s)}. A uniform inverse seed of the Y map has exactly this probability of label X=x. For any pointwise kappa-dominated inverse distribution the probability is at most kappa times this bound. For q adaptive trials (conditioned on full prior history and actual query, every inverse law obeys domination), and L candidates per trial each with such a bound, probability of ever getting target label <=min(1,q L kappa 2^{b-d+O(log s)}). For TV error epsilon use additive qL epsilon instead. Conditional on P=NP for general sampler; finite probability statements unconditional. This is a constraint on specified inverse interfaces, not on arbitrary source-aware algorithms. Can sample approximately uniformly under collapse via the same prefix counts on seed bits, using O(m+log t) dyadic precision to preserve relative accuracy even for smallest nonzero transitions (at least 2^-m before approximation), with actual randomness and arithmetic charged. No assertion that arbitrary inverter is uniform or dominated.

Augmenting y with a hash cell or other side information still gives PDT-2 with new Y. If cell globally isolates a seed, posterior of that seed's X label is 1. Thus isolating target-specific information cannot simultaneously erase superlogarithmic deficiency at the compared clock. Isolation only within already conditioned X is not global and does not imply this posterior property.

## PDT-4: complementary high-probability upper transport
Assume P=NP, s>=t^a for conditional coding. From y's shortest s-clock printer plus code for x given y, obtain (x,y) at s^B for fixed B with total length <=K^s(y)+I(x|y)+O(log s). Longpre-Watanabe SoI at that base gives for a larger fixed C:
K^{s^C}(x)+K^{s^C}(y|x)<=K^s(y)+I(x|y)+O(log s).
Then Bayes yields D_s(y)<=D_{s^C}(x)+D_{s^C}(y|x)+O(log s).
For any fixed x and any clock v, Pr_{Y|x}[D_v(Y|x)>=h]<=(m+1)2^-h: for each program length k<=m, at most 2^k outputs of complexity k, each with probability <=2^{-(k+h)}. Positive conditional probability >=2^-m. For h>=0, no longer programs can qualify. Same tail bound holds for marginal. Thus except conditional mass delta, D_s(y)<=D_{s^C}(x)+log((m+1)/delta)+O(log s). With posterior 1, PDT-2 plus this upper bound give clock-relaxed two-sided deficiency preservation up to logarithmic/exception allowance. No claim of equality at the same clock. No claim of novelty for counting tail or coding theorem.

## PDT-5: hostile controls and separation attempt
Uniform independent X,R of n bits. x=0^n has D_s(x)>=n-O(log n) with polynomial printing clock. Salted Y=(X xor R,R) is uniform on 2n bits, posterior p(x|y)=1 for compatible y, and each y generated from target x has D>=n-O(log n) after suitable relaxation. Unsalted Y=X xor R uniform on n bits independent of X, posterior exactly 2^-n, and conditional Y typically low-def by counting. Generic uniform inverse hits target label with probability 2^-n. Yet a source-aware decoder with x,y can compute r=x xor y for free up to linear work; thus label recovery is not necessary for every reduction. This explicit counterexample defeats any attempt to transfer the posterior bound to arbitrary inversion or SAT algorithms.

HDT requires hard low-deficiency outputs for every fixed c; simply padding hard canonical outputs while preserving source labels cannot make them low-def at the compared relaxed clock. Erasing label may lower deficiency but scoped inverse transfer becomes rare; no unconditional lower bound for source-aware inverse. If x is already low-def, PDT does not establish hardness. Need a native reduction recovering actual desired witness from arbitrary inverse preimages without depending on the low-posterior label, or an independent low-def hardness construction. Neither established.

## Resource / PH / barrier audit
Counts use one fixed Sigma2 oracle language in Stockmeyer; q is its actual deterministic exponent under collapse, not common to all PH. Physical clock and input length M includes full sampler evaluation/witness seed and prefix encoding. Number and precision of queries polynomial in t, actual bit complexity and output charged. For explicit normalized probability circuits, given candidate pair universal rational correctness is coNP, bounded existence Sigma2, minimality Pi2 for coNP eligibility, prefix extraction costs O(W(M+M^q2)) plus actual construction and circuit evaluation; no universal subclock coverage or exact semantic binary-clock verification. Odd-polarity A(b)=b, B(a)=1-a still has no compatible solution; PH collapse does not force it. S includes live sampler, arithmetic, input/parent states, addresses and random tapes, CM<=TS for same realization. Circuitization and all replay and output charged. No positive independent entropy for deterministic transcript given full seed. No FLMV crossing or stronger alternation-trading simulation; Kannan forall k exists L_k, not common exponent. Standard hashing/counting/coding/diagonal arguments relativize with matching oracle; no algebrization bypass. No ETH/SETH.

SoI exact statement from TR25-089 revision 1, March 13 2026 intro and section 2.1: exists fixed c,C,t0, for all t>=t0,x,y, K^t(x,y)>=K^{t^c}(x)+K^{t^c}(y|x)-C log t if P=NP; failure needs forall c,C,t0 exists t>=t0 and pair. Polynomial clock can be bounded by an integer power; output lengths must fit physical clock. Deterministic printing K, not Kt Levin or probabilistic pK. Converse of two-string statement remains open; Hirahara 2022 gives weaker average-case sufficient assumption. The posterior bound supplies no witness of violation.

## Sources
- https://eccc.weizmann.ac.il/report/2025/089/revision/1/download/ (visually inspected pp. 1 and 11)
- https://doi.org/10.1006/inco.1995.1120 ; primary conference abstract https://cse.sc.edu/~fenner/CCC/archives/1992-abstracts.pdf
- https://doi.org/10.1137/0214060 (Stockmeyer)
- https://doi.org/10.1016/0304-3975(86)90174-X (JVV)
- https://doi.org/10.4230/LIPIcs.CCC.2022.26
- https://eccc.weizmann.ac.il/report/2022/007/
- https://doi.org/10.1137/0222061 ; https://eccc.weizmann.ac.il/report/2005/015/ (related worst-to-average reductions, not claimed identical)
- https://doi.org/10.4230/LIPIcs.CCC.2024.29
- https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/
- https://hdl.handle.net/1721.1/149016
- https://doi.org/10.1145/1101821.1101822
- https://eccc.weizmann.ac.il/eccc-reports/2008/TR08-005/Paper.pdf
- https://github.com/nayuki/Reference-arithmetic-coding (reference implementation, no complexity bridge).

Executed local Python finite controls: 236632 Bayes, 236632 coding overhead, 709896 posterior rebate, 236632 uniform inverse, 1048544 approximate normalization, 126 unsalted mask, 5460 salted mask, total 2473922 assertions, zero failures. These test finite identities only, not asymptotic claims. Independent review pending. No schedules or routing modified.
