// C++17. Run: ./search p trials [gap|geometric|small]
#include <algorithm>
#include <array>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <numeric>
#include <random>
#include <set>
#include <string>
#include <vector>
using namespace std;
int main(int argc,char**argv){int p=atoi(argv[1]), trials=atoi(argv[2]);string mode=argc>3?argv[3]:"gap"; int m=(4*p+3)/3; if(p%3||p<3||m>31||p>=30)return 2;mt19937 rng(290011+p); vector<int> slots; for(int i=1;i<=p;i++){slots.insert(slots.end(),{i,i,-i,-i});} for(int i=1;i<=3;i++)slots.push_back(p+i); long long proper=0,patterns=0; for(int trial=0;trial<trials;trial++){
 shuffle(slots.begin(),slots.end(),rng); vector<uint32_t> col(p),port(3); uint32_t base=0; bool ok=true; set<array<int,3>> seen; for(int j=0;j<m;j++){array<int,3> c={slots[3*j],slots[3*j+1],slots[3*j+2]}; if(abs(c[0])==abs(c[1])||abs(c[0])==abs(c[2])||abs(c[1])==abs(c[2])){ok=false;break;} sort(c.begin(),c.end()); if(!seen.insert(c).second){ok=false;break;} int nport=0; int parity=1; for(int l:c){if(l<0)parity^=1; if(abs(l)<=p)col[abs(l)-1]|=1u<<j; else{port[l-p-1]=1u<<j;nport++;}} if(nport>1){ok=false;break;} if(parity)base|=1u<<j;}
 if(!ok)continue;proper++; array<int,8> best,cnt{}; best.fill(m+1); uint32_t v=base; vector<uint32_t> offset(8); for(int u=0;u<8;u++)for(int i=0;i<3;i++)if(u>>i&1)offset[u]^=port[i]; for(int a=0;a<(1<<p);a++){if(a)v^=col[__builtin_ctz((unsigned)a)];for(int u=0;u<8;u++){int t=__builtin_popcount(v^offset[u]);if(t<best[u]){best[u]=t;cnt[u]=1;}else if(t==best[u])cnt[u]++;} if(best[0]==1){break;}} if(best[0]==1)continue; patterns++; int a=best[1]-1; bool good=a>=1; for(int u=0;u<8;u++)if(best[u]!=a+__builtin_popcount((unsigned)u)+2*(u==0))good=false;
 if(mode=="geometric")good=good&&cnt[1]==cnt[2]&&cnt[1]==cnt[4]&&cnt[3]==cnt[5]&&cnt[3]==cnt[6]&&(long long)cnt[3]*cnt[3]==(long long)cnt[1]*cnt[7];
 if(mode=="small")good=good&&cnt[1]==1&&cnt[2]==1&&cnt[4]==1&&cnt[3]==2&&cnt[5]==2&&cnt[6]==2&&cnt[7]==3;
 if(good){cout<<"FOUND p="<<p<<" trial="<<trial<<" proper="<<proper<<" patterns="<<patterns<<" a="<<a<<"\n";for(int j=0;j<m;j++)cout<<slots[3*j]<<" "<<slots[3*j+1]<<" "<<slots[3*j+2]<<"\n";for(int w:cnt)cout<<w<<" ";cout<<"\n"; return 0;}}
 cout<<"NO p="<<p<<" trials="<<trials<<" proper="<<proper<<" nontrivial="<<patterns<<"\n";}
