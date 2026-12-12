/* Exact vertex separation number (= pathwidth, Kinnersley 1992) by subset DP.
   Input (stdin): repeated graphs "n m" then m lines "u v" (0-based); n <= 26.
   Output: one line per graph with vs(G). */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
int main(void){
  int n,m; static uint8_t *f=NULL; size_t cap=0;
  while(scanf("%d %d",&n,&m)==2){
    uint32_t nb[32]={0};
    for(int k=0;k<m;k++){int u,v; if(scanf("%d %d",&u,&v)!=2) return 1; nb[u]|=1u<<v; nb[v]|=1u<<u;}
    size_t N=(size_t)1<<n;
    if(N>cap){free(f); f=malloc(N); cap=N; if(!f) return 2;}
    f[0]=0;
    for(size_t S=1;S<N;S++){
      int bd=0; uint32_t s=(uint32_t)S;
      for(uint32_t t=s;t;t&=t-1){int u=__builtin_ctz(t); if(nb[u]&~s) bd++;}
      int best=255;
      for(uint32_t t=s;t;t&=t-1){int u=__builtin_ctz(t); int v=f[s&~(1u<<u)]; if(v<best) best=v;}
      f[S]=(uint8_t)(bd>best?bd:best);
    }
    printf("%d\n",f[N-1]); fflush(stdout);
  }
  return 0;
}
