#include <array>
#include <bit>
#include <cstdint>
#include <iostream>
#include <unordered_map>
#include <vector>
#include <chrono>
using namespace std;
using B=array<uint64_t,4>;
struct Hash{size_t operator()(B const& b)const{size_t h=0;for(auto x:b)h^=x+0x9e3779b97f4a7c15ULL+(h<<6)+(h>>2);return h;}};
B operator&(B a,B const&b){for(int i=0;i<4;i++)a[i]&=b[i];return a;}
B operator^(B a,B const&b){for(int i=0;i<4;i++)a[i]^=b[i];return a;}
int count(B const& a){int n=0;for(auto x:a)n+=popcount(x);return n;}
void setbit(B& a,int x){a[x/64]|=1ULL<<(x%64);}
vector<int> points(B a){vector<int> p;for(int i=0;i<4;i++)while(a[i]){int j=countr_zero(a[i]);p.push_back(i*64+j);a[i]&=a[i]-1;}return p;}
B masks[256],adj[256];unordered_map<B,bool,Hash> memo;uint64_t calls=0,splits=0,isolated=0;
// 2-bit blocks: 0 wildcard (all three outputs valid), 1,2,3 forced labels.
bool can(B const& f){++calls;auto it=memo.find(f);if(it!=memo.end())return it->second;auto p=points(f);int m=p.size();for(int x:p)if(count(f&adj[x])==0){++isolated;memo[f]=false;return false;}if(m==2){memo[f]=true;return true;}
vector<B> seen;for(int l=1;l<256;l++){B a=f&masks[l],b=f^a;if(count(a)!=m/2)continue;if(a>b)swap(a,b);bool dup=false;for(auto const& s:seen)if(s==a){dup=true;break;}if(dup)continue;seen.push_back(a);++splits;if(can(a)&&can(b)){memo[f]=true;return true;}}
memo[f]=false;return false;}
int main(){auto start=chrono::steady_clock::now();for(int x=0;x<256;x++){for(int l=1;l<256;l++)if(popcount((unsigned)(x&l))%2)setbit(masks[l],x);for(int y=0;y<256;y++)if(x!=y){bool ok=true;for(int j=0;j<4;j++){int a=(x>>(2*j))&3,b=(y>>(2*j))&3;if(a&&b&&a!=b)ok=false;}if(ok)setbit(adj[x],y);}}
B full;full.fill(~0ULL);bool possible=false;for(int t=1;t<=4;t++){int l=0;for(int j=0;j<t;j++)l|=1<<(2*j);B a=full&masks[l],b=full^a;bool x=can(a),y=can(b);possible|=x&&y;cout<<"support="<<t<<" branch1="<<x<<" branch0="<<y<<" states="<<memo.size()<<" calls="<<calls<<" splits="<<splits<<" isolated="<<isolated<<endl;}
cout<<"depth7="<<possible<<" seconds="<<chrono::duration<double>(chrono::steady_clock::now()-start).count()<<endl;}
