# ITL-1 and LCS-1: exact infinite induction frontier and local certificate seed obstruction
2026-11-30 20:31 Pacific. PROVED WITH SCOPE; independent review requested. P vs NP OPEN.

## Intake
Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF (f9eb1a35f78fb6170b6d23029fd30f47a1064519), revised pvsnp manuscript, prior SCSE report and recent issue #328 entries CTCC6/7/8 (7300593889), CAP2 (7300325924), QCR02 (7300105673), DGC02 (7300452159), DPT03 (7300836120), BTP/NBO (7300759105). CTCC star expansion floor has a compact counterstrategy; CAP2 factorized escape and nonhereditary bridge diagnostic reinforce that a representation floor is not a decision lower bound. Native curvature/face contraction remains a distinct constructive track; no native adapter, no fresh native replay, no external Drive intake.

## ITL-1 exact induction criterion
Fix base hierarchy level k and independently justified alternating simulation profiles for the same complete QSAT_k, both decision polarities, constructible clocks, bit-local quasilinear reduction, original source length N. For each j>=k let f_j be the minimum of the intact available exponent profiles (not a componentwise minimum); assume positive, nonincreasing, bounded above, with positive limit h0, or more generally |log f_j|=O(log(j+1)). The induction from prior SCSE/FOCE and Williams Thm 4.5 has A_k=1, b_j=A_j f_j, A_(j+1)=A_j b_j=A_j^2 f_j. Before the first b_j<1, all intermediate scales >= original scale, so the complementary simulation of the last j-1 blocks merges the first block, then previous compressions give A_j. At that scale invoke the fixed-base complete-problem simulation with j blocks. Fix all levels before N grows. Strict margins absorb polylogs. No use of infinite alternations in a machine.

The *numerical recurrence* has a finite strict crossing iff
G_k=sum_(r>=0) 2^(-r-1) log f_(k+r)<0.
Proof: log A_(k+r)=2^r sum_(i<r)2^(-i-1)log f_(k+i). Thus log b_(k+r)=2^r G_k + log f_(k+r)-sum_(l>=0)2^(-l-1)log f_(k+r+l). Monotonicity makes the last difference nonnegative. If G_k>=0 no crossing at any finite depth. If G_k<0 the first term tends to minus infinity exponentially and the difference is bounded (or O(log(r+1)) in the stated log-growth case). Thus some finite level crosses. When h0>0 is a known lower bound, exact rational finite certificate A_j*h0>=1 excludes all future crossings: log A_j+log h0 is a lower bound on 2^(j-k)G_k. If b_j<1 it certifies crossing. If f_j becomes a constant floor, comparison at that first constant point decides all future levels, including equality. No claim of completeness for other alternation-trading schedules.

For the ordinary deterministic profile f_j=s+(t-s)/j, 0<=s<1, t>=1, write t=s+(1-s)(k+c). Unique critical c=c*(k,s) lies strictly between 0 and 1: at c=0 all f_j<=1 with strict later; at c=1, by concavity log(s+(1-s)(k+1)/(k+r)) >= (1-s)log((k+1)/(k+r)), and Jensen strict E log(k+r)<log(k+1) since E r=1 for geometric weights 2^(-r-1). G increases strictly in c. Therefore induction improves the direct time-exponent threshold by strictly LESS than 1-s, regardless of depth. In fact c*=1-(1+s)/k+O(k^-2) for fixed s: expand log f at c near 1, using E r=1, E r^2=3 and exponential tail; G=(1-s)[(c-1)/k + ((1+s)+O(|c-1|))/k^2+O(k^-3)]. Shifted SCSE and scoped CM curves have same bound with denominator j-offset and numerator offset adjusted, and taking max with a fixed floor <1 can only reduce the gain. This falsifies an unlimited exponent improvement by *this recurrence*, not all speedup methods. No assumption P=NP alone gives the required caps.

## LCS-1 exact seed/local probe tradeoff
Let x be n independent raw source bits, fixed claimed parity a, a source-indexed descriptor fixed independent of x except the source pointer. A deterministic local checker V(x,z,a,j) reads at most D source bits on every challenge (adaptive arbitrary addresses allowed; all other source-dependent state must be included in z, or regenerated and charged to D). Exact soundness: for all x,z, if every j accepts then parity(x)=a. Completeness for all x of parity a: some B-bit seed z has every j accept. Challenge set independent of x (invalid indices padded); fixed cap 1<=D<=n. No restriction on internal computational work, number of challenges, or accesses to the seed; lower bound is on source probes only.

Theorem: B >= ceil(n/D)-1, exactly tight. For fixed seed and claim, each rejecting leaf of the depth-D source decision tree for each j excludes a subcube specified by <=D read bits; the intersection of accepting sets is therefore a width-D CNF (possibly huge, not constructed). All satisfying inputs are parity-a, hence isolated in every one-bit direction. PPZ satisfiability coding lemma bounds the slice by 2^(n-n/D). For completeness, 2^(n-1) <= 2^B*2^(n-n/D); integer B gives bound. Self-contained PPZ argument: each accepted x and coordinate i has a critical clause of width<=D falsified by flipping i. In a uniform random permutation i is last in that clause with probability >=1/D; the decoder knows that bit via unit propagation without guessing it. For a fixed ordering, randomized guessing at each unforced bit has probability 2^(-number unforced) of producing x; summing probabilities over solutions <=1. Jensen gives average probability >=2^(-n+n/D) for each isolated x. Thus slice bound. Exact upper bound partitions into h=ceil(n/D) blocks, seed supplies h-1 block parities, last determined by claimed overall parity, universal j selects block, checker reads <=D bits and compares. Both polarities, no exponential stored CNF, seed acquisition scans n-D+O(D) bits, local CPU O(D polylog n), O(log n) scratch plus read-only seed. If seed is variable-length prefix-free, H(Z|a)>=n/D-1 for uniform input of fixed parity; follows from H(X|Z,a)<=n-n/D and H(X|a)=n-1.

For an SCSE endpoint with uniform soundness even on malformed/off-path states, include at most S retained source-dependent bits in the seed, so B+S>=ceil(n/D)-1. If w=O(log N) bits per input probe, replace D by w times #probes; all address/control bits charged. For N=n or N=Theta(n log n) this gives max(b,s)+d>=1 (ignoring polylogs) for seed length exponent b, state exponent s, checker probe/time exponent d<1. Consequently h=max(b,s,d)>=1/2. This only excludes simultaneous very small seed/state/probe exponents. h=0.95 or h=0.6 not excluded. If arbitrary states are not in the soundness quantifier or a free source-dependent transcript is allowed, do not apply the bound.

Acquisition lemma: any deterministic seed acquisition algorithm for the correct *given* parity claim a, with worst-case R source-bit probes (including any retained state), must have R+D>=n. On a valid input x if fewer bits read, flip an unread bit to y of opposite parity. Soundness gives a rejecting challenge on y using x's seed. Choose a bit unprobed by acquisition and this rejecting trace (exists since R+D<n), flip it in y to x' of parity a. x' matches acquisition transcript of x and rejecting transcript of y, hence acquires the same seed but fails its local check, contradiction. Does not require acquisition to work on wrong-parity inputs. Thus fast verification does not mean sublinear deterministic acquisition.

Virtual ordinary SAT realization: fixed-size indexed 2CNF query has chain variables v0..vn, units v0=0,vn=a, two binary clauses for each v_(i-1) XOR v_i=x_i. Each query bit (including sign) decodes with at most one raw source bit and polylog index work. Exactly one satisfying assignment iff parity(x)=a; encoded expanded length Theta(n log n), original raw length n, or Theta(n log n) for explicit formula. This is a virtual-SAT endpoint diagnostic, not a claim that an arbitrary solver must use such endpoints, or a transfer to native planar cubic monotone exact-one. It is itself linearly solvable and hence demonstrates a real restricted architecture obstruction even on P problems. No ETH/SETH.

## Executed checks
Python exact Fraction scan all base levels 2..100 where profile defined, plus 200,1000,10000, using A_j*h0>=1 stopping certificates (16 iterations cap, zero unresolved). Illustrative u=20.3,s=.71,mu=20.41,h=.95. All caps hypothetical, CM rows under faithful serialization / all seeded replay cap:
profile | first direct k | first finite inductive k -> j | last noncrossing k
ordinary | 68 | 67 -> 69 | 66
scoped CM | 66 | 65 -> 66 | 64
SCSE dual | 69 | 68 -> 70 | 67
SCSE positive | 70 | 69 -> 71 | 68
SCSE dual CM | 67 | 66 -> 67 | 65
SCSE positive CM | 68 | 67 -> 68 | 66
VFOCE selected | 71 | 70 -> 72 | 69
Ordinary/dual/positive/VFOCE first-crossing b=950818527747/953912500000<1; CM cases b=1429823/1430000<1. All earlier noncrosses certified for arbitrarily many induction levels of this schedule (not only finite sweep). Monotonicity extends crossings to higher k for the same hypothetical profile, fixed each k. At s=.71 critical c* ~.870246 (k10), .983483 (k100), .998296 (k1000); numerical illustration only.
Exhaustive 328,762 parity-subset/width closure checks n<=5, all PPZ bounds satisfied; maximum slice sizes n4: [1,4,6,8], n5: [1,4,8,12,16]. 36,868 block-certificate correct/wrong polarity checks n<=10, 1,020 explicit XOR-chain query truth/count checks n<=8, zero discrepancies. No physical resource trace, no fresh native input run. Reproducible core:
```python
from fractions import Fraction as F
from itertools import combinations
from math import ceil
s,u,mu,h=map(F,['.71','20.3','20.41','.95'])
profiles=[(2,lambda j:(u+(j-1)*s)/j,s),(2,lambda j:max(s,(mu+(j-2)*s)/j),s),(2,lambda j:max(h,(u+(j-2)*s)/(j-1)),h),(3,lambda j:max(h,(u+(j-3)*s)/(j-2)),h),(3,lambda j:max(h,(mu+(j-3)*s)/(j-1)),h),(4,lambda j:max(h,(mu+(j-4)*s)/(j-2)),h),(4,lambda j:max(h,(u+(j-4)*s)/(j-3)),h)]
for start,f,floor in profiles:
    rows=[]
    for k in list(range(start,101))+[200,1000,10000]:
        A=F(1)
        for j in range(k,k+16):
            b=A*f(j)
            if b<1:rows.append((k,j,True,b));break
            if A*floor>=1:rows.append((k,j,False,A*floor));break
            A*=b
        else:raise AssertionError('unresolved')
    print(next(k for k in range(start,101) if f(k)<1),next(r for r in rows if r[2]))
checks=0
for n in range(1,6):
    pts=[x for x in range(1<<n) if x.bit_count()%2==0]
    for sub in range(1<<len(pts)):
        X=[x for i,x in enumerate(pts) if sub>>i&1]
        for D in range(1,n+1):
            masks=[sum(1<<i for i in a) for a in combinations(range(n),D)]
            proj=[{x&m for x in X} for m in masks]
            closure=[y for y in range(1<<n) if all(y&m in p for m,p in zip(masks,proj))]
            if len(closure)==len(X):assert len(X)**D<=2**(n*D-n)
            checks+=1
print(checks)
for n in range(1,11):
    for D in range(1,n+1):
        masks=[((1<<min(D,n-i))-1)<<i for i in range(0,n,D)]
        for x in range(1<<n):
            a=x.bit_count()%2
            z=[(x&m).bit_count()%2 for m in masks[:-1]]
            tail=(a-sum(z))%2
            assert len(z)==ceil(n/D)-1
            assert all((x&m).bit_count()%2==v for m,v in zip(masks,z+[tail]))
            assert not all((x&m).bit_count()%2==v for m,v in zip(masks,z+[1-tail]))
for n in range(1,9):
    for x in range(1<<n):
        for b in (0,1):
            def sat(y):
                if y&1 or ((y>>n)&1)!=b:return False
                for i in range(1,n+1):
                    a,c=(y>>(i-1))&1,(y>>i)&1
                    bit=(x>>(i-1))&1
                    if bit:
                        if not ((a or c) and ((not a) or (not c))):return False
                    else:
                        if not (((not a) or c) and (a or (not c))):return False
                return True
            assert sum(sat(y) for y in range(1<<(n+1)))==int(x.bit_count()%2==b)
```

## Sources and first OPEN
PPZ, Satisfiability Coding Lemma, FOCS 1997 pp568-569, Lemma 2; https://cseweb.ucsd.edu/~paturi/myPapers/pubs/PaturiPudlakZane_1997_focs.pdf (PDF pages 3-4 visually checked). Diehl & van Melkebeek 2006 Eq3-4/Lemma5/Theorem7, https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf (pp6,7,9 rendered); Williams 2006 Theorem4.5 https://people.csail.mit.edu/rrw/sat-journal-final.pdf. ITL numerical frontier generalizes the fixed recurrence, not all known induction methods; LCS application of PPZ, not claim of priority. First OPEN: prove simultaneous all-input sublinear-space and sufficiently economical causal controller, from P=NP alone, or develop nonrelativizing alternative. The exact frontier confirms ordinary induction cannot absorb arbitrary unknown p. LCS shows cheap local certificate checks demand seed/state or paid source access, but achievable square-root split leaves room. Receiver causal compiler: test local checker resource contract with parity virtual endpoint; red team: audit soundness across state and acquisition bound. P vs NP OPEN.
