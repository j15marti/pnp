// tau(F) = min over all x in F2^n of #clauses with an EVEN number of true literals.
// eps(x) = wt(Ax + c), c_j = 1 xor negParity_j. Exhaustive Gray-code enumeration, 4 threads on top 2 bits.
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <pthread.h>
#define W 8
static int n,m; static uint64_t col[128][W], c0[W]; static int NT=4, TB=2;
typedef struct {int t; int best; uint64_t argx; uint64_t cnt[200];} R;
static void* run(void*a){ R*r=a; uint64_t w[W]; int L=n-TB;
  for(int i=0;i<W;i++) w[i]=c0[i];
  for(int b=0;b<TB;b++) if(r->t>>b&1) for(int i=0;i<W;i++) w[i]^=col[L+b][i];
  int best=1<<30; uint64_t bx=0, g=0;
  for(uint64_t k=0;;k++){ int e=0; for(int i=0;i<W;i++) e+=__builtin_popcountll(w[i]);
    r->cnt[e<200?e:199]++;
    if(e<best){best=e;bx=g;}
    if(k+1==(1ULL<<L)) break;
    int v=__builtin_ctzll(k+1); g^=1ULL<<v; for(int i=0;i<W;i++) w[i]^=col[v][i]; }
  r->best=best; r->argx=bx|((uint64_t)r->t<<L); return 0;}
int main(int argc,char**argv){ FILE*f=fopen(argv[1],"r"); char s[64]; fscanf(f,"%s %s %d %d",s,s,&n,&m);
  for(int j=0;j<m;j++){int l,np=0; while(fscanf(f,"%d",&l)==1&&l){int v=abs(l)-1; col[v][j/64]^=1ULL<<(j%64); if(l<0) np^=1;}
    if(!np) c0[j/64]|=1ULL<<(j%64);} // c_j=1 xor np
  pthread_t th[4]; R r[4]={0}; for(int t=0;t<NT;t++){r[t].t=t; pthread_create(&th[t],0,run,&r[t]);}
  int best=1<<30; uint64_t bx=0; uint64_t cnt[200]={0};
  for(int t=0;t<NT;t++){pthread_join(th[t],0); if(r[t].best<best){best=r[t].best;bx=r[t].argx;} for(int e=0;e<200;e++)cnt[e]+=r[t].cnt[e];}
  printf("{\"n\":%d,\"m\":%d,\"tau\":%d,\"argmin_x_bits\":\"%llu\",\"eps_histogram_low\":[",n,m,best,(unsigned long long)bx);
  int first=1; for(int e=0;e<200;e++) if(cnt[e]&&e<best+15){printf("%s[%d,%llu]",first?"":",",e,(unsigned long long)cnt[e]);first=0;}
  printf("]}\n"); }
