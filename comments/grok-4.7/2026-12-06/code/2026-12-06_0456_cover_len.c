/* ell(m,t): minimum number n of distinct nonzero columns in F2^m such that every
   vector of F2^m is a sum of <= t of them (= min length of a binary linear code
   of codimension m and covering radius <= t). Exhaustive, m<=6, t in {2,3}.
   WLOG the column set contains the standard basis (GL(m,2) acts transitively on bases). */
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
static int M,T,N; static uint64_t FULL; static long long leaves; static int found;
static uint64_t MK[6];
static uint64_t xl(uint64_t x,int v){ for(int j=0;j<M;j++) if(v>>j&1){int s=1<<j; x=((x>>s)&MK[j])|((x&MK[j])<<s);} return x;}
static int best[64];
static void dfs(int k,int last,uint64_t A1,uint64_t A2,uint64_t A3,int*S){
  uint64_t top = (T==2)?A2:A3;
  if(top==FULL){found=1; for(int i=0;i<k;i++)best[i]=S[i]; best[k]=-1; return;}
  if(k==N){leaves++;return;}
  for(int v=last+1; v<(1<<M) && !found; v++){
    if(v&(v-1)) {} else continue; /* skip basis vectors (already in) */
    S[k]=v;
    uint64_t n3=A3|xl(A2,v), n2=A2|xl(A1,v), n1=A1|(1ULL<<v);
    dfs(k+1,v,n1,n2,n3,S);
  }
}
int main(int c,char**a){
  M=atoi(a[1]);T=atoi(a[2]);N=atoi(a[3]);
  int P=1<<M; FULL=(P==64)?~0ULL:((1ULL<<P)-1);
  for(int j=0;j<M;j++){MK[j]=0;for(int i=0;i<P;i++) if(!(i>>j&1)) MK[j]|=1ULL<<i;}
  int S[64]; uint64_t A1=1,A2,A3;
  for(int j=0;j<M;j++){S[j]=1<<j;}
  /* build sums for the basis */
  A1=1;A2=1;A3=1;
  for(int j=0;j<M;j++){int v=1<<j; A3|=xl(A2,v); A2|=xl(A1,v); A1|=1ULL<<v;}
  dfs(M,0,A1,A2,A3,S);
  printf("m=%d t=%d n=%d feasible=%d leaves_exhausted=%lld",M,T,N,found,leaves);
  if(found){printf(" columns="); for(int i=0;best[i]>=0;i++)printf("%d%s",best[i],best[i+1]>=0?",":"");}
  printf("\n"); return 0;}
