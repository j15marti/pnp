/* node check.js benchmarks.json; pinned corpus e315349cd6c1fe3fa696504859f28312f6aab69a */
function run(corpus){
let seed=0x0c12d001;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
const fail=x=>{throw Error(x)};const pc=x=>{let c=0;for(;x;x&=x-1)c++;return c};
const evalq=(q,x)=>q.reduce((a,m)=>a^Number((m&x)===m),0);
const pol=(q,a,b)=>evalq(q,a)^evalq(q,b)^evalq(q,a^b)^evalq(q,0);
function kernel(cols){let piv=new Map(),keep=[],nulls=[];for(let j=0;j<cols.length;j++){let c=cols[j],d=1<<j;while(c){let i=c.toString(2).length-1;if(!piv.has(i)){piv.set(i,[c,d]);keep.push(j);break}let [v,w]=piv.get(i);c^=v;d^=w}if(!c)nulls.push(d)}return {keep,nulls}}
function combine(qs,a){let s=new Set();qs.forEach((q,i)=>{if(a>>i&1)for(let m of q){if(s.has(m))s.delete(m);else s.add(m)}});return [...s]}
function polarCols(qs,d,v){let out=[];for(let j=0;j<v;j++){let c=0n,bit=0n;for(let q of qs)for(let k=0;k<v;k++,bit++)if(pol(q,1<<(d+j),1<<(d+k)))c|=1n<<bit;out.push(c)}return out}
function reduce(qs,d,v){let r=qs.length,h=[0],span=new Set([0]),basis=[];for(let a=1;a<(1<<r);a++)h[a]=kernel(polarCols([combine(qs,a)],d,v)).keep.length/2;
let changed=true;while(changed){changed=false;for(let a=1;a<(1<<r);a++){if(!span.has(a)&&h[a]<r+basis.length){basis.push(a);for(let x of [...span])span.add(x^a);changed=true}}}
let low=basis.map(a=>combine(qs,a)),p=kernel(polarCols(low,d,v));let sig=p.nulls.map(z=>{let c=0n,bit=0n;for(let q of low)for(let y of [0,...Array.from({length:d},(_,j)=>1<<j)]){if(evalq(q,y^(z<<d))^evalq(q,y))c|=1n<<bit;bit++}return c});let k=kernel(sig),dirs=p.keep.map(i=>1<<i).concat(k.keep.map(i=>p.nulls[i]));if(dirs.length>2*basis.length*(r+basis.length-1)+basis.length*(d+1))fail("size");return {r,h,span,basis,low,dirs}}
let stats={randomSystems:0,rankGapSystems:0,publicDeals:0,strictEquationDrops:0,strictPrivateDrops:0,walshChecks:0};
function verify(qs,d,v,kind){let R=reduce(qs,d,v);stats[kind]++;if(R.basis.length<qs.length)stats.strictEquationDrops++;if(R.dirs.length<v)stats.strictPrivateDrops++;
for(let y=0;y<(1<<d);y++){let hist=new Int32Array(1<<qs.length),lcount=0,kcount=0;for(let z=0;z<(1<<v);z++){let x=y|(z<<d),out=0;qs.forEach((q,i)=>out|=evalq(q,x)<<i);hist[out]++;if(R.basis.every(a=>pc(a&out)%2===0))lcount++}
for(let s=0;s<(1<<R.dirs.length);s++){let z=0;R.dirs.forEach((a,i)=>{if(s>>i&1)z^=a});if(R.low.every(q=>!evalq(q,y|(z<<d))))kcount++}
if((hist[0]>0)!==(lcount>0)||lcount!==kcount*2**(v-R.dirs.length))fail("equivalence");
for(let a=1;a<hist.length;a++){let w=0;for(let x=0;x<hist.length;x++)w+=(pc(a&x)%2?-1:1)*hist[x];if(w!==0&&Math.abs(w)!==2**(v-R.h[a]))fail("walsh");stats.walshChecks++}
stats.publicDeals++}return {l:R.basis.length,private:R.dirs.length,halfRanks:R.h}}
for(let i=0;i<600;i++){let d=rand(4),v=1+rand(7),r=1+rand(4),n=d+v,mons=[0];for(let j=0;j<n;j++){mons.push(1<<j);for(let k=0;k<j;k++)mons.push((1<<j)|(1<<k))}let qs=Array.from({length:r},()=>mons.filter(()=>rand(5)===0));verify(qs,d,v,"randomSystems")}
for(let i=0;i<50;i++){let d=3,v=8,H=[];for(let j=0;j<v;j+=2)H.push((1<<(d+j))|(1<<(d+j+1)));let q1=[...H,1],q2=[...H,2, ...(i%2?[0]:[])];verify([q1,q2],d,v,"rankGapSystems")}
let prism=[];for(let n of [4,6,8,10,12]){let qs=[];for(let i=0;i<n;i++){let a=1<<((i+n-1)%n),b=1<<i,c=1<<((i+1)%n);qs.push([0,a,b,c],[a|b,a|c,b|c])}let count=0;for(let x=0;x<(1<<n);x++)if(qs.every(q=>!evalq(q,x)))count++;if(count!==(n%3===0?3:0))fail("prism");prism.push({n,count,equations:qs.length,rankGap:n<=6?reduce(qs,0,n).basis.length:"cap decline"})}
const inst=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40"),s=inst.dimacs;let hash=2166136261;for(let c of s)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;if(s.length*8!==17480||hash.toString(16)!=="ccc3bf0c")fail("source");let cs=s.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0;
function dpll(a){nodes++;a=a.slice();for(;;){let unit=0,uns=[];for(let c of cs){if(c.some(l=>a[Math.abs(l)]===Math.sign(l)))continue;let free=c.filter(l=>a[Math.abs(l)]===0);if(!free.length)return false;uns.push(free);if(free.length===1){unit=free[0];break}}if(unit){a[Math.abs(unit)]=Math.sign(unit);continue}if(!uns.length)return true;let x=Math.abs(uns.reduce((p,q)=>p.length<=q.length?p:q)[0]);for(let val of [1,-1]){a[x]=val;if(dpll(a))return true}return false}}
let sat=dpll(Array(41).fill(0));if(sat)fail("random40");return {stats,prism,random40:{N:s.length*8,fnv:hash.toString(16),nodes,sat,rankGap:"declined: quadratic adapter has 368 equations before row reduction; no rank cap certified"}}
}
console.log(JSON.stringify(run(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
