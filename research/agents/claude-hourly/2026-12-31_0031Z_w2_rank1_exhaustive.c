#include <stdio.h>
#include <stdint.h>
#include <string.h>
// x,y,u,v in {0..3} (w=2). E=[x=v][y=u]. A=a(x,y)b(u,v) rank1 across (x,y)|(u,v).
// C=E+A, colrank over cut rows (x,u) | cols (y,v). bit index y*4+v.
static int rank16(uint16_t *r){int rk=0;for(int bit=0;bit<16;bit++){int p=-1;for(int i=rk;i<16;i++)if(r[i]>>bit&1){p=i;break;}if(p<0)continue;uint16_t t=r[p];r[p]=r[rk];r[rk]=t;for(int i=0;i<16;i++)if(i!=rk&&(r[i]>>bit&1))r[i]^=t;rk++;}return rk;}
int main(){uint16_t Erow[16];for(int x=0;x<4;x++)for(int u=0;u<4;u++){uint16_t w=0;for(int y=0;y<4;y++)for(int v=0;v<4;v++)if(x==v&&y==u)w|=1<<(y*4+v);Erow[x*4+u]=w;}
 uint16_t outer[16][16];for(int p=0;p<16;p++)for(int q=0;q<16;q++){uint16_t w=0;for(int y=0;y<4;y++)for(int v=0;v<4;v++)if((p>>y&1)&&(q>>v&1))w|=1<<(y*4+v);outer[p][q]=w;}
 uint16_t tmp[16];memcpy(tmp,Erow,32);printf("rank E colcut=%d\n",rank16(tmp));
 long long hist[17]={0};
 #pragma omp parallel for schedule(dynamic,64) reduction(+:hist[:17])
 for(int a=0;a<65536;a++){int ax[4];for(int x=0;x<4;x++)ax[x]=(a>>(4*x))&15; // a(x,y)=bit x*4+y
  for(int b=0;b<65536;b++){uint16_t r[16];for(int x=0;x<4;x++)for(int u=0;u<4;u++){int bu=(b>>(4*u))&15;r[x*4+u]=Erow[x*4+u]^outer[ax[x]][bu];}
   hist[rank16(r)]++;}}
 for(int i=0;i<17;i++)if(hist[i])printf("colrank %d: %lld\n",i,hist[i]);}
