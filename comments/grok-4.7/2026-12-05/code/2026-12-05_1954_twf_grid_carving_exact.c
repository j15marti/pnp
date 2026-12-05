/* Exact tree-cut width (carving width) of the ATC-TWF-3.2 / ATC-RRC two-pass grid ID multigraph.
   Vertices: cells (i,j) of [q]^2, id = i*q+j.  Edges = adjacent distinct IDs in the word
   w = (row-major pass)(column-major pass): horizontal, row-wrap, vertical, column-wrap, junction.
   b(T) = max over tree nodes U of |cut(U)|; b* = min over rooted binary trees with leaves = IDs.
   Usage: ./twf_grid_carving q   (q<=4: full 3^n DP;  also prints min cut per subset size). */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
static int q,n,E; static int eu[200],ev[200];
static void add(int a,int b){eu[E]=a;ev[E]=b;E++;}
static int cut(uint32_t S){int c=0;for(int e=0;e<E;e++)c+=((S>>eu[e])&1)!=((S>>ev[e])&1);return c;}
int main(int argc,char**argv){
  q=atoi(argv[1]);n=q*q;E=0;
  int prev=-1; /* walk the word, add edge for each adjacent distinct pair */
  for(int i=0;i<q;i++)for(int j=0;j<q;j++){int id=i*q+j;if(prev>=0&&prev!=id)add(prev,id);prev=id;}
  for(int j=0;j<q;j++)for(int i=0;i<q;i++){int id=i*q+j;if(prev>=0&&prev!=id)add(prev,id);prev=id;}
  printf("q=%d n=%d edges=%d\n",q,n,E);
  uint32_t N=1u<<n; unsigned char*c=malloc(N);
  int mn[64];for(int k=0;k<=n;k++)mn[k]=999;
  for(uint32_t S=0;S<N;S++){c[S]=cut(S);int k=__builtin_popcount(S);if(c[S]<mn[k])mn[k]=c[S];}
  printf("min cut by size k:");for(int k=0;k<=n;k++)printf(" %d",mn[k]);printf("\n");
  int bal=999;for(int k=0;k<=n;k++)if(3*k>=n&&3*k<=2*n&&mn[k]<bal)bal=mn[k];
  printf("min cut over n/3<=|S|<=2n/3: %d\n",bal);
  if(n<=16){
    unsigned char*g=malloc(N);
    for(uint32_t S=1;S<N;S++){
      if(__builtin_popcount(S)==1){g[S]=c[S];continue;}
      int best=999; uint32_t low=S&-S;
      for(uint32_t A=(S-1)&S;A;A=(A-1)&S){ if(!(A&low))continue; uint32_t B=S^A; if(!B)continue;
        int m=g[A]>g[B]?g[A]:g[B]; if(m<best)best=m;}
      g[S]=best>c[S]?best:c[S];
    }
    printf("EXACT tree-cut width b*(q=%d) = %d\n",q,g[N-1]);
    free(g);
  }
  free(c);return 0;}
