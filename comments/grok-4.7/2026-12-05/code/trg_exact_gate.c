/* TRG-1 exact gate floor checker (Grok 4.7, 2026-12-05 KST).
 * Encoding (TRG-1, commit 2d4d685): candidate C = n z-blocks + 1 t-block, K bits each;
 * z_j = parity(block j), t = parity(last block). Selector D(C) outputs (b, y_1..y_m).
 * D valid for F iff for all C: (b=0 and F(y,z)=1) or (b=1 and y_1=t).
 * D is "valid on some NO instance" iff b=1 points all satisfy y_1=t and the set
 * R={(y,z): some C with b=0 outputs y and has parity vector z} is NO-compatible,
 * i.e. for every y some z with (y,z) not in R (then F:=indicator(R) is a NO matrix
 * and D is valid for it; NO is closed downward so this is exact).
 * Exhaustive search over ALL fan-in-2 circuits with exactly G gates (unused gates allowed,
 * so this covers <=G), all 16 two-input functions, constants 0/1 and inputs as sources,
 * every output any node.  Usage: ./a.out m n K G [IP]  (IP=1: TRG-2 inner-product blocks of K pairs)  prints FOUND/NONE and counts. */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#define W 4
typedef struct { uint64_t w[W]; } tt;
static int m,n,K,G,N,P,NW,IP=0;
static tt node[64]; static int nn;
static tt T, Z[4], ONES;
static long long circuits=0, outchecks=0;
static tt op(int f, tt a, tt b){ tt r; for(int i=0;i<W;i++){ uint64_t x=a.w[i],y=b.w[i],v=0;
  if(f&1) v|=~x&~y; if(f&2) v|=~x&y; if(f&4) v|=x&~y; if(f&8) v|=x&y; r.w[i]=v&ONES.w[i];} return r; }
static int nz(tt a){ for(int i=0;i<NW;i++) if(a.w[i]) return 1; return 0; }
static tt AND(tt a, tt b){ tt r; for(int i=0;i<W;i++) r.w[i]=a.w[i]&b.w[i]; return r; }
static tt XOR(tt a, tt b){ tt r; for(int i=0;i<W;i++) r.w[i]=a.w[i]^b.w[i]; return r; }
static tt NOT(tt a){ tt r; for(int i=0;i<W;i++) r.w[i]=~a.w[i]&ONES.w[i]; return r; }
static int outidx[8]; static int found=0;
static int test(void){
  tt b=node[outidx[0]];
  if(nz(AND(b, XOR(node[outidx[1]],T)))) return 0;
  tt nb=NOT(b);
  for(int yv=0; yv<(1<<m); yv++){
    tt my=nb; for(int i=0;i<m;i++){ tt yi=node[outidx[1+i]]; my=AND(my, ((yv>>i)&1)? yi: NOT(yi)); }
    int allz=1;
    for(int zv=0; zv<(1<<n) && allz; zv++){
      tt mz=my; for(int j=0;j<n;j++) mz=AND(mz, ((zv>>j)&1)? Z[j]: NOT(Z[j]));
      if(!nz(mz)) allz=0; /* (yv,zv) not in R */
    }
    if(allz) return 0; /* yv paired with every z -> F would need forall z F(yv,z): YES-forcing */
  }
  return 1;
}
static void outs(int k){
  if(found) return;
  if(k==m+1){ outchecks++; if(test()){ found=1; printf("FOUND outputs:"); for(int i=0;i<=m;i++) printf(" %d",outidx[i]); printf("\n"); } return; }
  for(int v=0; v<nn; v++){ outidx[k]=v; outs(k+1); if(found) return; }
}
static void gates(int g){
  if(found) return;
  if(g==G){ circuits++; outs(0); return; }
  for(int a=0;a<nn;a++) for(int c=a+1;c<nn;c++) for(int f=0;f<16;f++){
    node[nn]=op(f,node[a],node[c]); nn++; gates(g+1); nn--; if(found) return; }
}
int main(int argc,char**argv){
  m=atoi(argv[1]); n=atoi(argv[2]); K=atoi(argv[3]); G=atoi(argv[4]); if(argc>5) IP=atoi(argv[5]);
  N=(n+1)*K*(IP?2:1); P=1<<N; NW=(P+63)/64; if(N>8){fprintf(stderr,"N>8\n");return 1;}
  memset(&ONES,0,sizeof ONES); for(int p=0;p<P;p++) ONES.w[p>>6]|=1ULL<<(p&63);
  nn=0; memset(&node[0],0,sizeof(tt)); nn++; node[nn++]=ONES;
  for(int v=0; v<N; v++){ tt x; memset(&x,0,sizeof x); for(int p=0;p<P;p++) if((p>>v)&1) x.w[p>>6]|=1ULL<<(p&63); node[nn++]=x; }
  for(int j=0;j<=n;j++){ tt x; memset(&x,0,sizeof x); for(int p=0;p<P;p++){ int par=0; if(!IP){ for(int k=0;k<K;k++) par^=(p>>(j*K+k))&1; } else { for(int k=0;k<K;k++) par^=((p>>(j*2*K+2*k))&1)&((p>>(j*2*K+2*k+1))&1); } if(par) x.w[p>>6]|=1ULL<<(p&63);} if(j<n) Z[j]=x; else T=x; }
  gates(0);
  printf("%s m=%d n=%d K=%d G=%d : %s  (circuits=%lld outchecks=%lld)\n",IP?"IP ":"PAR",m,n,K,G,found?"FOUND":"NONE",circuits,outchecks);
  return 0;
}
