/* Exhaustive check, over ALL labeled strict 2P2N-3SAT formulas on n variables, of
   (P1) the odd-codegree graph O is even (every vertex has even O-degree),
   (P2) |O| is even, W is even,
   (P3) W == 2*#{pairs with k_uw odd and C_uw<0}  (mod 4),
   (P4) W != 2.
   (S)  brute-force satisfiability of every formula (n<=6: 2^n assignments).
   Also tallies W histogram.  Usage: ./parity_check n                        */
#include <stdio.h>
#include <stdlib.h>
#define MAXN 9
#define MAXM 12
int n,m; int cv[MAXM][3],cs[MAXM][3],nc=0,posl[MAXN],negl[MAXN];
long long tot=0,viol[5]={0},hist[64]={0},unsat[64]={0};
int issat(){ for(int x=0;x<(1<<n);x++){ int ok=1; for(int c=0;c<m&&ok;c++){ int t=0; for(int i=0;i<3;i++){ int b=(x>>cv[c][i])&1; if((cs[c][i]>0)==b) t=1;} if(!t) ok=0;} if(ok) return 1;} return 0; }
void check(){ int C[MAXN][MAXN]={{0}},K[MAXN][MAXN]={{0}};
  for(int c=0;c<m;c++)for(int i=0;i<3;i++)for(int j=i+1;j<3;j++){int a=cv[c][i],b=cv[c][j];if(a>b){int t=a;a=b;b=t;} C[a][b]+=cs[c][i]*cs[c][j];K[a][b]++;}
  int W=0,O=0,oddneg=0,deg[MAXN]={0};
  for(int a=0;a<n;a++)for(int b=a+1;b<n;b++){W+=abs(C[a][b]); if(K[a][b]&1){O++;deg[a]++;deg[b]++; if(C[a][b]<0)oddneg++;}}
  tot++; hist[W]++;
  for(int v=0;v<n;v++) if(deg[v]&1){viol[1]++;break;}
  if((O&1)||(W&1)) viol[2]++;
  if(((W-2*oddneg)%4+4)%4) viol[3]++;
  if(W==2) viol[4]++;
  if(n<=6 && !issat()) unsat[W]++; }
void rec(int v,int lastkey){
  if(v<n&&posl[v]==0&&negl[v]==0){ rec(v+1,-1); return; }
  if(v==n){ if(nc==m) check(); return; }
  for(int sv=-1;sv<=1;sv+=2){ if(sv>0?posl[v]==0:negl[v]==0)continue;
   for(int a=v+1;a<n;a++)for(int sa=-1;sa<=1;sa+=2){ if(sa>0?posl[a]==0:negl[a]==0)continue;
    for(int b=a+1;b<n;b++)for(int sb=-1;sb<=1;sb+=2){ if(sb>0?posl[b]==0:negl[b]==0)continue;
     int key=(((sv>0)*MAXN+a)*2+(sa>0))*MAXN*2+b*2+(sb>0); if(key<=lastkey)continue; if(nc>=m)return;
     cv[nc][0]=v;cv[nc][1]=a;cv[nc][2]=b;cs[nc][0]=sv;cs[nc][1]=sa;cs[nc][2]=sb;
     int s3[3]={sv,sa,sb},v3[3]={v,a,b}; for(int i=0;i<3;i++){if(s3[i]>0)posl[v3[i]]--;else negl[v3[i]]--;}
     nc++; rec(v,key); nc--;
     for(int i=0;i<3;i++){if(s3[i]>0)posl[v3[i]]++;else negl[v3[i]]++;}
  }}}}
int main(int c,char**v){n=atoi(v[1]);m=4*n/3;for(int i=0;i<n;i++)posl[i]=negl[i]=2; rec(0,-1);
  printf("n=%d formulas=%lld violations P1=%lld P2=%lld P3=%lld P4(W==2)=%lld\nW histogram:",n,tot,viol[1],viol[2],viol[3],viol[4]);
  for(int w=0;w<64;w++) if(hist[w]) printf(" %d:%lld",w,hist[w]); printf("\n");
  if(n<=6){ long long u=0; for(int w=0;w<64;w++) u+=unsat[w]; printf("unsatisfiable formulas (all W): %lld\n",u);} return 0;}
