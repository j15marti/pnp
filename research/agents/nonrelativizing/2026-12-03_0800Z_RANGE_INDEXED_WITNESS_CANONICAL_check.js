// IWC-1: exact finite controls. Run with node.
const assert = (v,msg) => {if(!v) throw Error(msg)};
const range=n=>Array.from({length:n},(_,i)=>i);
function mul(a,b,m,poly){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&(1<<m))a^=poly;}return c;}
function evalpoly(cs,x,m,p){let y=0;for(let j=cs.length-1;j>=0;j--)y=mul(y,x,m,p)^cs[j];return y&1;}
function tuples(n,k){if(k===0)return [[]];return tuples(n,k-1).flatMap(a=>range(n).map(i=>[...a,i]));}
function choose(n,k,start=0){if(k===0)return [[]];return range(n-start).flatMap(z=>choose(n,k-1,start+z+1).map(a=>[start+z,...a]));}
let independence=0,indexed=0,canonical=0,existence=0;
for(const [m,p] of [[2,7],[3,11]])for(const t of [2,3]){
 const M=1<<m, cs=tuples(M,t), tables=cs.map(a=>range(M).map(x=>evalpoly(a,x,m,p)));
 for(const idx of choose(M,t)){
  const bins=Array(1<<t).fill(0);
  for(const f of tables)bins[idx.reduce((b,i,j)=>b|(f[i]<<j),0)]++;
  assert(bins.every(v=>v===cs.length/(1<<t)),"t-wise independence");independence++;
 }
}
const bit=(v,i)=>(v>>i)&1;
function Q(f,S,b,I,x,j){return (!bit(S,x)||bit(f,x)===b)&&!!bit(S,I[j])&&(j===I.length-1||I[j]<I[j+1]);}
function Wset(M,t,ss){return ss.flatMap(S=>[0,1].flatMap(b=>tuples(M,t).map(I=>({S,b,I}))));}
function allZ(M,t){return range(M).flatMap(x=>range(t).map(j=>({x,j})));}
for(const t of [2,3,4]){
 const M=4, Z=allZ(M,t), W=Wset(M,t,range(1<<M));
 for(const f of range(1<<M)){
  for(const {S,b,I} of W){
   const expected=I.every((i,j)=>bit(S,i)&&(j===0||I[j-1]<i))&&range(M).every(x=>!bit(S,x)||bit(f,x)===b);
   const got=Z.every(({x,j})=>Q(f,S,b,I,x,j));
   assert(got===!!expected,"indexed witness");indexed++;
  }
 }
}
// Actual four-block logic, factoring independent existential choices.
// Seed descriptions are truth-table masks in this tiny test.
let state=17431;function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n;}
for(let trial=0;trial<160;trial++){
 const M=4,t=2+ rnd(2), ss=range(1+rnd(5)).map(()=>rnd(16)),W=Wset(M,t,ss),Z=allZ(M,t);
 const seeds=range(16).filter(()=>rnd(5)!==0);
 const G=f=>ss.every(S=>[0,1].every(b=>range(M).filter(x=>bit(S,x)).length<t||range(M).some(x=>bit(S,x)&&bit(f,x)!==b)));
 const bad=f=>W.some(({S,b,I})=>Z.every(({x,j})=>Q(f,S,b,I,x,j)));
 for(const f of seeds){assert(G(f)===!bad(f),"Good vs Bad");existence++;}
 const first=seeds.find(G);
 for(const f of seeds){
  const left=W.every(({S,b,I})=>Z.some(({x,j})=>!Q(f,S,b,I,x,j)));
  const right=seeds.every(f2=>f2>=f||bad(f2));
  // forall(W,f2) exists(z,W2) forall z2 factors into left and right.
  assert((left&&right)===(f===first),"canonical formula");canonical++;
  for(let i=0;i<M;i++)for(let b=0;b<2;b++){
   assert((left&&right&&bit(f,i)===b)===(f===first&&bit(f,i)===b),"rail");canonical++;
  }
 }
}
console.log(JSON.stringify({independence,indexed,existence,canonical,failures:0}));
