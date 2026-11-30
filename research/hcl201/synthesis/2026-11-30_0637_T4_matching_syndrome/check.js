// Exact independent seed, signature and local gadget verifier. Node >=18.
const assert=require('node:assert/strict');
function S(l,a,b,c){return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]}
function P(l,a,b,c){return [[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]]}
function occ(c,x){return c.reduce((s,l)=>s+Number(Boolean(x>>(Math.abs(l)-1)&1)===(l>0)),0)}
function verify(F,n){let cnt=new Map();for(const c of F){assert.equal(new Set(c.map(Math.abs)).size,3);for(const l of c)cnt.set(l,(cnt.get(l)||0)+1)}for(let j=1;j<=n;j++){assert.equal(cnt.get(j),2);assert.equal(cnt.get(-j),2)}}
let SCount=[],PCount=[];
for(let e=0;e<8;e++){let s=0,p=0;for(let a=0;a<8;a++){let x=e+(a<<3);s+=Number(S([1,2,3],4,5,6).every(c=>occ(c,x)>0));p+=Number(P([1,2,3],4,5,6).every(c=>occ(c,x)>0))}assert.equal(s,2*e.toString(2).replace(/0/g,'').length);assert(p>=2);SCount.push(s);PCount.push(p)}
let F=[],k=3;
for(const [l,y] of [[1,2],[-1,3]])for(const q of [[l,y,y],[l,-y,-y]]){F.push(...S(q,k+1,k+2,k+3));k+=3}
let G=F.map(c=>c.slice());G[0][0]*=-1;G[10][0]*=-1;verify(F,k);verify(G,k);
let hist=[{},{}],ts=[new Uint8Array(1<<k),new Uint8Array(1<<k)];
for(let j=0;j<2;j++)for(let x=0;x<1<<k;x++){let e=0,t=0;for(const c of [F,G][j]){let z=occ(c,x);e+=+(z===0);t+=+(z%2===0)}hist[j][e]=(hist[j][e]||0)+1;ts[j][x]=t}
assert.equal(hist[0][0]||0,0);assert.equal(hist[0][1],3072);assert.equal(hist[1][0],128);
function table(T,vs){let a=new Uint32Array((1<<vs.length)*21);for(let x=0;x<T.length;x++){let g=0;for(let j=0;j<vs.length;j++)g|=((x>>vs[j])&1)<<j;a[g*21+T[x]]++}return a}
let checks=0;
function chk(vs){assert.deepEqual(table(ts[0],vs),table(ts[1],vs));checks+=1<<vs.length}
chk([]);for(let i=0;i<k;i++){chk([i]);for(let j=i+1;j<k;j++)chk([i,j])}
assert.equal(checks,451);
let a=table(ts[0],[0,3,4]),b=table(ts[1],[0,3,4]);assert.equal(a[6],288);assert.equal(b[6],96);
let sigCount=0,sigFreq={};
for(let n of [4,6]){let E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);let counts={};for(let g=0;g<1<<E.length;g++){let adj=new Uint8Array(n);for(let i=0;i<E.length;i++)if((g>>i)&1){let [u,v]=E[i];adj[u]|=1<<v;adj[v]|=1<<u}
function pm(S){if(S===0)return true;let u=31-Math.clz32(S&-S);S^=1<<u;let p=adj[u]&S;while(p){let bit=p&-p;p^=bit;if(pm(S^bit))return true}return false}
let sig=[];for(let x=0;x<16;x++)if(pm(((1<<n)-1)^x))sig.push(x);
if(sig.includes(3)&&sig.includes(12)){assert(sig.length>=4);counts[sig.length]=(counts[sig.length]||0)+1}sigCount++}sigFreq[n]=counts}
let A=[[-1,2,-3],[2,-3,-4],[-2,4,5],[-2,5,-6],[3,4,6],[3,-5,-6],[-4,-5,6],[-1,7,-8],[7,-8,-9],[-7,9,10],[-7,10,-11],[8,9,11],[8,-10,-11],[-9,-10,11],[1,12,13],[12,-13,-14],[-12,14,-15],[-12,15,-16],[-13,14,-16],[13,15,16],[-14,-15,16],[1,-17,-18],[17,-18,-19],[17,19,20],[-17,20,-21],[18,19,21],[18,-20,-21],[-19,-20,21]];verify(A,21);assert.equal(A.filter(c=>c.filter(l=>l>0).length%2===0).length,2);
console.log(JSON.stringify({SCount,PCount,seedAssignments:2*(1<<k),energyHist:hist,guardPatterns:checks,guard000_t6:[a[6],b[6]],sigCount,sigFreq,articulationWitnessSyndrome:2}));
