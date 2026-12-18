/* Grok 4.7, 2026-12-13 04:47 KST.  Solver-free exact test "tw(H) <= w ?" for a graph H with n <= 64.
   KNOWN THEOREM (Bodlaender-Fomin-Koster-Kratsch-Thilikos 2006/2012): tw(H) <= w iff there is an
   elimination ordering v1..vn with |Q(S_{i-1}, v_i)| <= w for all i, where S_{i-1}={v1..v_{i-1}} and
   Q(S,v) = vertices outside S+{v} reachable from v by a path whose interior lies in S.
   We enumerate, level by level, every set S that can be eliminated in some order with all |Q| <= w
   (exhaustive BFS over the subset lattice, hash-set dedup).  "NO" (V unreachable) certifies tw(H) >= w+1.
   Input on stdin: "n m" then m lines "u v" (0-based).  Usage: ./tw_dp w */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
typedef uint64_t u64;
static int n; static u64 adj[64];
static u64 *tab; static size_t cap, cnt;
static size_t h(u64 x){ x^=x>>33; x*=0xff51afd7ed558ccdULL; x^=x>>33; x*=0xc4ceb9fe1a85ec53ULL; x^=x>>33; return (size_t)x; }
static int ins(u64 x){ size_t i=h(x)&(cap-1); while(tab[i]){ if(tab[i]==x) return 0; i=(i+1)&(cap-1);} tab[i]=x; cnt++; return 1; }
static int popc(u64 x){ return __builtin_popcountll(x); }
static u64 Q(u64 S, int v){ /* vertices outside S+v reachable from v through S */
  u64 seen = 1ULL<<v, fr = 1ULL<<v, out = 0;
  while(fr){ int x = __builtin_ctzll(fr); fr &= fr-1; u64 nb = adj[x] & ~seen; seen |= nb;
    out |= nb & ~S; fr |= nb & S; }
  return out; }
int main(int argc, char**argv){
  int w = atoi(argv[1]); int m; if(scanf("%d %d",&n,&m)!=2) return 1;
  for(int i=0;i<m;i++){ int a,b; if(scanf("%d %d",&a,&b)!=2) return 1; adj[a]|=1ULL<<b; adj[b]|=1ULL<<a; }
  u64 full = (n==64)?~0ULL:((1ULL<<n)-1);
  /* store S+1 shifted so that 0 marks empty slot: use key = S | (1ULL<<63) requires n<=63 */
  if(n>63){ fprintf(stderr,"n<=63 required\n"); return 1; }
  size_t lcap = 1<<20; u64 *cur = malloc(lcap*8), *nxt = malloc(lcap*8); size_t nc=1, nn; cur[0]=0;
  size_t total=1;
  for(int lev=0; lev<n; lev++){
    { double b=1; for(int j=0;j<lev+1;j++) b=b*(n-j)/(j+1); double need=(double)nc*n; if(b<need) need=b; cap=1; while((double)cap < 2*need+16) cap<<=1; } tab = calloc(cap,8); cnt=0; nn=0;
    for(size_t i=0;i<nc;i++){ u64 S=cur[i];
      for(int v=0; v<n; v++) if(!(S>>v&1)){
        if(popc(Q(S,v))<=w){ u64 T=S|(1ULL<<v);
          if(ins(T|(1ULL<<63))){ if(nn==lcap){ lcap*=2; cur=realloc(cur,lcap*8); nxt=realloc(nxt,lcap*8);} nxt[nn++]=T; } } } }
    free(tab); total+=nn;
    fprintf(stderr,"level %d: %zu sets\n", lev+1, nn);
    if(nn==0){ printf("tw > %d : no set of size %d is eliminable (states explored %zu)\n", w, lev+1, total); return 0; }
    u64*t=cur; cur=nxt; nxt=t; nc=nn;
  }
  printf("tw <= %d : V eliminable (states %zu)\n", w, total); (void)full; return 0; }
