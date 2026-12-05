/* Exact minimum run width b_min for the ATC-RRC-4 grid two-pass word.
   IDs: cells (i,j) of a q x q grid, id = i*q+j.
   Word: pass 1 row-major, pass 2 column-major, concatenated.
   r(S) = number of maximal runs of the word whose IDs lie in S.
   b(order) = max over prefixes S of r(S); b_min = min over orders.
   DP over subsets: F(S) = max(r(S), min_{v in S} F(S\{v})), F(empty)=0.
   Also verifies delta_G(S) = 2 r(S) (sentinel multigraph identity) on all S,
   and reports min over |S|=floor(n/2) of r(S) and of the grid edge boundary. */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
int main(int argc,char**argv){
  int q=atoi(argv[1]); int n=q*q; int L=2*n;
  int *w=malloc(sizeof(int)*L);
  for(int i=0;i<q;i++)for(int j=0;j<q;j++)w[i*q+j]=i*q+j;          /* row-major */
  for(int j=0;j<q;j++)for(int i=0;i<q;i++)w[n+j*q+i]=i*q+j;        /* column-major */
  uint64_t N=1ULL<<n;
  uint8_t *F=malloc(N); uint8_t *R=malloc(N);
  long bad=0;
  for(uint64_t S=0;S<N;S++){
    int r=0,prev=0; for(int k=0;k<L;k++){int in=(S>>w[k])&1; if(in&&!prev)r++; prev=in;}
    R[S]=(uint8_t)r;
    if(q<=4){ /* delta identity check: multigraph with sentinel -1 at both ends */
      int d=0; int a=-1; for(int k=0;k<=L;k++){int b=(k<L)?w[k]:-1;
        int ia=(a<0)?0:(int)((S>>a)&1), ib=(b<0)?0:(int)((S>>b)&1);
        if(a!=b && ia!=ib) d++; a=b;}
      if(d!=2*r) bad++; }
  }
  F[0]=0;
  for(uint64_t S=1;S<N;S++){
    int best=255; uint64_t T=S; while(T){int v=__builtin_ctzll(T); T&=T-1; int f=F[S&~(1ULL<<v)]; if(f<best)best=f;}
    F[S]=(uint8_t)(R[S]>best?R[S]:best);
  }
  int half=n/2, minr=255, mingrid=1<<30;
  for(uint64_t S=0;S<N;S++) if(__builtin_popcountll(S)==half){
    if(R[S]<minr)minr=R[S];
    int g=0; for(int i=0;i<q;i++)for(int j=0;j<q;j++){int c=(S>>(i*q+j))&1;
      if(j+1<q && c!=((S>>(i*q+j+1))&1))g++; if(i+1<q && c!=((S>>((i+1)*q+j))&1))g++;}
    if(g<mingrid)mingrid=g; }
  printf("q=%d n=%d b_min=%d  min_{|S|=%d} r(S)=%d  min_{|S|=%d} gridboundary=%d  delta_identity_failures=%ld%s\n",
    q,n,F[N-1],half,minr,half,mingrid,bad,(q<=4)?"":" (identity not checked)");
  /* reconstruct an optimal order */
  uint64_t S=N-1; int ord[64]; int k=n;
  while(S){ uint64_t T=S; int pick=-1; while(T){int v=__builtin_ctzll(T);T&=T-1; if(F[S&~(1ULL<<v)]<=F[N-1]){ /* need prefix-feasible */
        if(F[S&~(1ULL<<v)]<=F[N-1]){pick=v;break;}}}
    ord[--k]=pick; S&=~(1ULL<<pick);} 
  printf("  optimal order (cell ids i*q+j):"); for(int t=0;t<n;t++)printf(" %d",ord[t]); printf("\n");
  return 0;
}
