/* Exact optimal nonlinear sketch for tiny n (Grok 4.7, 2026-11-30 04:01 KST).
   good(S): for every mask y, x.y has an adaptive decision tree of depth <= q on S.
   depth(S,y)=0 if parity constant on S (incl. |S|<=1), else 1+min_i max(depth(S0),depth(S1)).
   Output: minimum number of good sets partitioning F2^n (good sets are closed under
   subsets, so partition = cover), and the max good-set size.  n<=4 (2^16 sets). */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static int n,q,N,M; static signed char *dep; static unsigned char *good;
static int par(int v){return __builtin_popcount(v)&1;}
static int depth(int S,int y){
  int idx=S*N+y; if(dep[idx]>=0) return dep[idx];
  int first=-1,cst=1;
  for(int x=0;x<N;x++) if(S>>x&1){int p=par(x&y); if(first<0) first=p; else if(p!=first){cst=0;break;}}
  if(cst){dep[idx]=0;return 0;}
  int best=100;
  for(int i=0;i<n;i++){int S0=0,S1=0; for(int x=0;x<N;x++) if(S>>x&1){ if(x>>i&1) S1|=1<<x; else S0|=1<<x; }
    if(!S0||!S1) continue; int a=depth(S0,y),b=depth(S1,y); int m=1+(a>b?a:b); if(m<best) best=m;}
  dep[idx]=best; return best;}
int main(int argc,char**argv){n=atoi(argv[1]);q=atoi(argv[2]);N=1<<n;M=1<<N;
  dep=malloc((size_t)M*N); memset(dep,-1,(size_t)M*N); good=calloc(M,1);
  int maxg=0;
  for(int S=1;S<M;S++){int ok=1; for(int y=0;y<N;y++) if(depth(S,y)>q){ok=0;break;} good[S]=ok; if(ok&&__builtin_popcount(S)>maxg) maxg=__builtin_popcount(S);}
  unsigned char *f=malloc(M); f[0]=0;
  for(int U=1;U<M;U++){int low=U&-U; int rest=U^low; int best=255;
    for(int T=rest;;T=(T-1)&rest){int S=T|low; if(good[S]){int v=1+f[U^S]; if(v<best) best=v;} if(T==0) break;}
    f[U]=best;}
  printf("%d %d\n",f[M-1],maxg); return 0;}
