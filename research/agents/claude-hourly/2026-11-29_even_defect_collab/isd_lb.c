/* Independent lower-bound certificate for tau(F) = min_x wt(Ax+c) (collab run).
 * Method: disjoint information sets (Brouwer-Zimmermann style covering argument).
 *   Find T pairwise disjoint row sets I_1..I_T, each of size n with A_{I_t} invertible.
 *   For any x put e = Ax+c. If wt(e) <= R then sum_t wt(e|I_t) <= R, so some t has
 *   wt(e|I_t) <= W := floor(R/T). Given y = e|I_t, x = A_{I_t}^{-1}(y + c_{I_t}) is unique.
 *   Hence enumerating all y of weight <= W on every I_t enumerates EVERY x with eps(x) <= R.
 * We take T=4, W=11 => complete list of all x with eps(x) <= 47 (since 4*12 = 48 > 47).
 * Output: every x with eps<=47 (deduplicated), so min and low histogram are exact.
 * Usage: ./isd_lb file.cnf [W] [R]     (compile: gcc -O3 -march=native -fopenmp)
 */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <omp.h>
#define MAXM 256
#define NW 4             /* words for m<=256 */
typedef struct { uint64_t w[NW]; } vec;
static int n, m;
static uint64_t row[MAXM];   /* A_j as n-bit mask (n<=64) */
static int cbit[MAXM];
static int T = 4;
static int W = 11, R = 47;
static inline int wt(const vec *v){ int s=0; for(int i=0;i<NW;i++) s+=__builtin_popcountll(v->w[i]); return s; }
static inline void vx(vec *a, const vec *b){ for(int i=0;i<NW;i++) a->w[i]^=b->w[i]; }

/* invert n x n matrix given as rows (n-bit masks); returns 0 if singular. inv rows out */
static int invert(const uint64_t *M, uint64_t *inv){
  uint64_t a[64], b[64];
  for(int i=0;i<n;i++){ a[i]=M[i]; b[i]=1ULL<<i; }
  for(int col=0; col<n; col++){
    int p=-1; for(int r=col;r<n;r++) if((a[r]>>col)&1){p=r;break;}
    if(p<0) return 0;
    uint64_t t=a[p]; a[p]=a[col]; a[col]=t; t=b[p]; b[p]=b[col]; b[col]=t;
    for(int r=0;r<n;r++) if(r!=col && ((a[r]>>col)&1)){ a[r]^=a[col]; b[r]^=b[col]; }
  }
  for(int i=0;i<n;i++) inv[i]=b[i];   /* a = I, so inv*M = I: inv row i = b[i] */
  return 1;
}
static inline int par(uint64_t v){ return __builtin_parityll(v); }

/* found list */
#define MAXF 100000
static uint64_t fx[MAXF]; static int fe[MAXF]; static int nf=0;
static void record(uint64_t x, int e){
  #pragma omp critical
  { int dup=0; for(int i=0;i<nf;i++) if(fx[i]==x){dup=1;break;}
    if(!dup && nf<MAXF){ fx[nf]=x; fe[nf]=e; nf++; } }
}
static int eps_of(uint64_t x){ int s=0; for(int j=0;j<m;j++) s += par(row[j]&x) ^ cbit[j]; return s; }

int main(int argc, char **argv){
  if(argc>2) W=atoi(argv[2]); if(argc>3) R=atoi(argv[3]);
  FILE *f=fopen(argv[1],"r"); char line[1024]; int j=0;
  while(fgets(line,sizeof line,f)){
    if(line[0]=='c'||line[0]=='%') continue;
    if(line[0]=='p'){ sscanf(line,"p cnf %d %d",&n,&m); continue; }
    int a,b,c; if(sscanf(line,"%d %d %d",&a,&b,&c)!=3) continue;
    int l[3]={a,b,c}, neg=0; row[j]=0;
    for(int i=0;i<3;i++){ int v=abs(l[i]); row[j]|=1ULL<<(v-1); if(l[i]<0) neg^=1; }
    cbit[j]=1^neg; j++;
  }
  if(j!=m||n>64||m>MAXM){ fprintf(stderr,"parse\n"); return 1; }
  /* greedy disjoint information sets: scan rows, add row to current set if it raises rank */
  int used[MAXM]={0}; int sets[8][64];
  for(int t=0;t<T;t++){
    uint64_t basis[64]={0}; int k=0;  /* basis indexed by pivot bit */
    for(int r=0;r<m && k<n;r++){ if(used[r]) continue;
      uint64_t v=row[r];
      for(int bit=n-1;bit>=0;bit--) if((v>>bit)&1){ if(basis[bit]) v^=basis[bit]; else { basis[bit]=v; break; } }
      if(v){ sets[t][k++]=r; used[r]=1; }
    }
    if(k<n){ fprintf(stderr,"only %d disjoint full-rank sets (set %d rank %d)\n",t,t,k); return 2; }
  }
  printf("{\"n\":%d,\"m\":%d,\"T\":%d,\"W\":%d,\"R\":%d,\"sets\":[",n,m,T,W,R);
  for(int t=0;t<T;t++){ printf("%s[",t?",":""); for(int i=0;i<n;i++) printf("%s%d",i?",":"",sets[t][i]); printf("]"); }
  printf("],\n");
  long long nodes_total=0;
  for(int t=0;t<T;t++){
    uint64_t M[64], inv[64];
    for(int i=0;i<n;i++) M[i]=row[sets[t][i]];
    if(!invert(M,inv)){ fprintf(stderr,"singular\n"); return 3; }
    /* x = inv^T-applied: row-form. We have inv*M = I where M rows are A_I. Solve A_I x = z:
       x = inv_col... compute X = M^{-1} explicitly: x_k = sum_i Minv[k][i] z_i.
       inv (as computed) satisfies inv*M = I with inv rows as combos of M rows: b[i] = sum of
       M rows giving e_i^T, i.e. (inv * M)_i = unit row i, i.e. inv = M^{-1} as matrix with
       row i a mask over row indices. So x = M^{-1} z: x_k = parity(inv[k] & z). */
    /* column generator: for unit y = e_i on I: z = e_i, x = M^{-1} e_i -> mask colx[i] */
    uint64_t colx[64]; for(int i=0;i<n;i++){ colx[i]=0; for(int k=0;k<n;k++) if((inv[k]>>i)&1) colx[i]|=1ULL<<k; }
    uint64_t zc=0; for(int i=0;i<n;i++) if(cbit[sets[t][i]]) zc|=1ULL<<i;
    uint64_t x0=0; for(int k=0;k<n;k++) if(par(inv[k]&zc)) x0|=1ULL<<k;   /* y=0 => A_I x = c_I */
    /* sanity: A_I x0 = c_I */
    for(int i=0;i<n;i++) if((par(row[sets[t][i]]&x0)^cbit[sets[t][i]])!=0){ fprintf(stderr,"inv bug\n"); return 4; }
    vec g[64], e0; memset(&e0,0,sizeof e0);
    for(int jj=0;jj<m;jj++) if(par(row[jj]&x0)^cbit[jj]) e0.w[jj>>6]|=1ULL<<(jj&63);
    for(int i=0;i<n;i++){ memset(&g[i],0,sizeof(vec));
      for(int jj=0;jj<m;jj++) if(par(row[jj]&colx[i])) g[i].w[jj>>6]|=1ULL<<(jj&63); }
    /* check e0 is zero on I and g[i]|I = unit */
    long long nodes=0;
    #pragma omp parallel for schedule(dynamic,1) reduction(+:nodes)
    for(int a=-1;a<n;a++){
      /* a=-1: y=0 only. else: combos whose smallest index is a */
      int idx[64]; vec st[65]; uint64_t xs[65];
      if(a<0){ nodes++; int w=wt(&e0); if(w<=R) record(x0,w); continue; }
      st[1]=e0; vx(&st[1],&g[a]); xs[1]=x0^colx[a]; idx[0]=a; int d=1;
      /* iterative DFS over increasing index sequences */
      for(;;){
        nodes++; int w=wt(&st[d]); if(w<=R){ uint64_t x=xs[d]; if(eps_of(x)!=w){fprintf(stderr,"mismatch\n"); exit(5);} record(x,w); }
        if(d<W && idx[d-1]+1<n){ idx[d]=idx[d-1]+1; st[d+1]=st[d]; vx(&st[d+1],&g[idx[d]]); xs[d+1]=xs[d]^colx[idx[d]]; d++; continue; }
        /* advance */
        for(;;){
          if(d==1) goto done;
          d--; idx[d]++;
          if(idx[d]<n){ st[d+1]=st[d]; vx(&st[d+1],&g[idx[d]]); xs[d+1]=xs[d]^colx[idx[d]]; d++; break; }
        }
      }
      done: ;
    }
    nodes_total+=nodes;
    fprintf(stderr,"set %d done, nodes %lld\n",t,nodes);
  }
  /* sort found by eps */
  int hist[MAXM+1]={0}; int best=1<<30; uint64_t bx=0;
  for(int i=0;i<nf;i++){ hist[fe[i]]++; if(fe[i]<best){best=fe[i]; bx=fx[i];} }
  printf("\"nodes\":%lld,\"found\":%d,\"min_eps\":%d,\"argmin\":\"%llu\",\"hist\":[",nodes_total,nf,best,(unsigned long long)bx);
  int first=1; for(int e=0;e<=R;e++) if(hist[e]){ printf("%s[%d,%d]",first?"":",",e,hist[e]); first=0; }
  printf("],\"low_x\":[");
  first=1; for(int e=0;e<=best+1;e++) for(int i=0;i<nf;i++) if(fe[i]==e){ printf("%s[%d,\"%llu\"]",first?"":",",e,(unsigned long long)fx[i]); first=0; }
  printf("]}\n");
  return 0;
}
