// Independent F2 rank of A_theta (Williams crossing-wire) via incremental basis insertion.
// A_theta(x,y,u,v)=#{S:|S|<=th, S subset G, complement(F) subset S, S\cap ... } mod 2, i.e.
// all i notin S need F_i, all i in S need G_i.
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
static long binom[40][40];
int main(int argc,char**argv){int w=atoi(argv[1]),th=atoi(argv[2]);int N=1<<w;long M=(long)N*N,W=(M+63)/64,Mm=N-1;
 for(int a=0;a<40;a++){binom[a][0]=1;for(int b=1;b<=a;b++)binom[a][b]=binom[a-1][b-1]+(b<=a-1?binom[a-1][b]:0);}
 uint64_t**piv=calloc(M,sizeof(uint64_t*));uint64_t*row=malloc(W*8);long r=0;
 for(long x=0;x<N;x++)for(long y=0;y<N;y++){memset(row,0,W*8);
  for(long u=0;u<N;u++)for(long v=0;v<N;v++){
   long F=(~(x^y))&(~(u^v))&Mm, G=(x^u)&(y^v)&Mm;
   if((~F&Mm)&~G)continue; // some i fails F must be in S but fails G
   int a=__builtin_popcountl(~F&Mm), b=__builtin_popcountl(F&G); long c=0;
   for(int j=0;j<=th-a;j++)c+=binom[b][j];
   if(c&1){long col=u*N+v;row[col>>6]|=1ULL<<(col&63);} }
  long k=W-1; while(1){while(k>=0&&!row[k])k--; if(k<0)break; long h=k*64+63-__builtin_clzll(row[k]);
   if(piv[h]){uint64_t*p=piv[h];for(long t=0;t<=k;t++)row[t]^=p[t];} else {piv[h]=malloc(W*8);memcpy(piv[h],row,W*8);r++;break;}}
 }
 printf("w=%d th=%d rank=%ld\n",w,th,r);return 0;}
