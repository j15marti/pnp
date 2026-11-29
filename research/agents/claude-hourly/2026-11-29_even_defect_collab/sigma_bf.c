/* Brute-force sigma(F) = min #even clauses over satisfying x (-1 if UNSAT) and tau(F).
 * Literal true iff x_v != neg. t_j = popcount((x ^ negmask_j) & varmask_j). n <= 30.
 * Usage: ./sigma_bf file.cnf   -> prints "sigma tau"
 */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
int main(int argc,char**argv){
  FILE*f=fopen(argv[1],"r"); char line[512]; int n=0,m=0,j=0;
  static uint32_t vm[100000], nm[100000];
  while(fgets(line,sizeof line,f)){
    if(line[0]=='p'){ sscanf(line,"p cnf %d %d",&n,&m); continue; }
    if(line[0]=='c') continue;
    int a,b,c; if(sscanf(line,"%d %d %d",&a,&b,&c)!=3) continue;
    int l[3]={a,b,c}; vm[j]=nm[j]=0;
    for(int i=0;i<3;i++){ int v=abs(l[i])-1; if(vm[j]>>v&1){fprintf(stderr,"repeated var\n");return 1;} vm[j]|=1u<<v; if(l[i]<0) nm[j]|=1u<<v; }
    j++;
  }
  if(j!=m||n>30){fprintf(stderr,"parse %d %d %d\n",j,m,n);return 1;}
  int sigma=-1,tau=1<<30;
  for(uint64_t x=0;x<(1ULL<<n);x++){
    int e=0,sat=1;
    for(int i=0;i<m;i++){ int t=__builtin_popcount(((uint32_t)x^nm[i])&vm[i]); if(!(t&1)){e++; if(!t) sat=0;} }
    if(e<tau) tau=e;
    if(sat && (sigma<0||e<sigma)) sigma=e;
  }
  printf("%d %d\n",sigma,tau); return 0;
}
