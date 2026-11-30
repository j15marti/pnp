function test(){
const parity=x=>{let a=0;while(x){x&=x-1n;a^=1}return a};
function sector(n,F,S,pins={},K=null){
 let B=new Map(),ops=0; const bit=i=>1n<<BigInt(i);
 function add(v,b){while(v){ops++;let p=v&-v;if(!B.has(p)){B.set(p,[v,b]);return true}let [w,c]=B.get(p);v^=w;b^=c}return b===0}
 for(let j=0;j<F.length;j++){let v=0n,b=S[j]?0:1;for(let l of F[j]){v^=bit(Math.abs(l)-1);b^=+(l<0)}if(!add(v,b))return {hist:{},ops,rank:B.size}}
 for(let i in pins)if(!add(bit(+i),pins[i]))return {hist:{},ops,rank:B.size};
 let form=Array(n),off=Array(n).fill(0),f=0;
 for(let i=n-1;i>=0;i--){let p=bit(i);if(!B.has(p)){form[i]=bit(f++);continue}let [v,c]=B.get(p);form[i]=0n;off[i]=c;for(let j=i+1;j<n;j++)if(v&bit(j)){form[i]^=form[j];off[i]^=off[j];ops++}}
 let d=Array(n).fill(0),t=0;for(let j=0;j<F.length;j++)if(S[j]){t++;for(let l of F[j])d[Math.abs(l)-1]+=Math.sign(l)}
 // 4E=t-sum d*(2x-1)=t+sum d*(-1)^x. 
 let a=new Map(),base=t,active=0;for(let i=0;i<n;i++)if(d[i]){active++;let c=d[i]*(off[i]?-1:1),v=form[i];if(v===0n)base+=c;else a.set(v,(a.get(v)||0)+c)}
 let terms=[...a].filter(z=>z[1]),C=new Map(),q=0;
 for(let [v,c] of terms){let w=v,z=0n;while(w){ops++;let p=w&-w;if(C.has(p)){let [u,h]=C.get(p);w^=u;z^=h}else{let h=bit(q++);C.set(p,[w,h^z]);z=h;break}}a.set(v,[c,z])}
 let hist={},lift=1n<<BigInt(f-q),lo=base,hi=base;for(let [v,c] of terms){lo-=Math.abs(c);hi+=Math.abs(c)}
 for(let y=0;y<2**q;y++){let e=base;for(let [v,c] of terms){let [coef,z]=a.get(v);e+=coef*(parity(z&BigInt(y))?-1:1);ops++}if(e%4||e<0)throw Error("energy");e/=4;let h=(hist[e]||0n)+lift;hist[e]=K!==null&&h>K?K:h}
 return {hist:Object.fromEntries(Object.entries(hist).map(([k,v])=>[k,String(v)])),ops,rank:B.size,f,q,active,lo,hi,terms:terms.length,t};
}
let seed=73951;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function gen(n){for(let attempt=0;attempt<20000;attempt++){let l=[];for(let i=1;i<=n;i++)l.push(i,i,-i,-i);for(let j=l.length-1;j>0;j--){let k=rand(j+1);[l[j],l[k]]=[l[k],l[j]]}let F=[];for(let j=0;j<l.length;j+=3)F.push(l.slice(j,j+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3))return F}throw Error("gen")}
function prof(F,x){let S=[],e=0;for(let c of F){let z=0;for(let l of c)z+=((x>>(Math.abs(l)-1))&1)^+(l<0);S.push(+(z%2===0));e+=+(z===0)}return [S,e]}
let counts={roots:0,queries:0,words:0,ops:0,infeasible:0,active:0,rank:0,cancellations:0,satRare:0,minSat:Infinity,maxFiber:0};
let controls=[];
for(let j=0;j<90;j++){let n=[3,6,9,12][j%4],F=gen(n),pins={};if(j%3===0)pins[rand(n)]=rand(2);let groups=new Map(),sat=0;for(let x=0;x<2**n;x++){counts.words++;if(Object.entries(pins).some(([i,b])=>((x>>i)&1)!==b))continue;let [S,e]=prof(F,x),key=S.join("");if(!groups.has(key))groups.set(key,{});let h=groups.get(key);h[e]=(h[e]||0)+1;if(e===0)sat++}counts.roots++;counts.minSat=Math.min(counts.minSat,sat);if(sat>0&&sat<=n)counts.satRare++;
let entries=[...groups.entries()];for(let k=0;k<Math.min(24,entries.length);k++){let [key,h]=entries[Math.floor(k*entries.length/Math.min(24,entries.length))],K=k%2?3n:null,expected=Object.fromEntries(Object.entries(h).map(([e,c])=>[e,String(K===null?c:Math.min(c,Number(K)))])),r=sector(n,F,[...key].map(Number),pins,K);if(JSON.stringify(r.hist)!==JSON.stringify(expected))throw Error(JSON.stringify({r,expected,n,F,key,pins}));counts.queries++;counts.ops+=r.ops;counts.active+=r.active;counts.rank+=r.q;counts.cancellations+=r.active-r.terms;counts.maxFiber=Math.max(counts.maxFiber,r.f)}
for(let k=0;k<3;k++){let S=F.map(()=>rand(2)),key=S.join(""),r=sector(n,F,S,pins);let expected=groups.get(key)||{};if(JSON.stringify(r.hist)!==JSON.stringify(Object.fromEntries(Object.entries(expected).map(([e,c])=>[e,String(c)]))))throw Error("inconsistent");counts.queries++;counts.ops+=r.ops;if(!groups.has(key))counts.infeasible++}
if(j%15===0)controls.push({n,sat,sectors:groups.size});
}
 // Connected cyclic blocks (all rows have two positive/two negative per variable via paired complementary signs).
 // For every triple with 4 parity clauses the full root count can be large, and a prescribed syndrome may be constant.
let grow=[];for(let g of [1,8,64,256]){let n=3*g,F=[];for(let i=0;i<g;i++){let [a,b,c]=[3*i+1,3*i+2,3*i+3];F.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}let S=F.map(()=>1),r=sector(n,F,S,{},1000000n);if(r.hist[g]!==String(Math.min(1e6,4**g)))throw Error("growth");grow.push({n,...r})}
return {counts,controls,grow};
}
console.log(JSON.stringify(test(),null,2));
