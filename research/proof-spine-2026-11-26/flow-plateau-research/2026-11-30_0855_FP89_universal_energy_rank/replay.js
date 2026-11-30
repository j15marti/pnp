// FP89 independent exhaustive Walsh and pivot variance audit.
const assert=(b)=>{if(!b)throw Error("audit failed")};
let seed=89;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function gen(n){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let z=0;z<100000;z++){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("generation")}
function energy(F,x){return F.filter(c=>c.every(l=>(((x>>(Math.abs(l)-1))&1)===0)===(l>0))).length}
function check(F,n){let a=Array.from({length:1<<n},(_,x)=>energy(F,x)),w=a.slice();for(let h=1;h<w.length;h*=2)for(let i=0;i<w.length;i+=2*h)for(let j=i;j<i+h;j++){let x=w[j],y=w[j+h];w[j]=x+y;w[j+h]=x-y}
let p=new Map();for(let i=1;i<w.length;i++)if(w[i]){let s=i;while(s){let j=31-Math.clz32(s);if(!p.has(j)){p.set(j,s);break}s^=p.get(j)}}
const q=p.size, piv=[...p.keys()], others=Array.from({length:n},(_,i)=>i).filter(i=>!p.has(i));
let ss=0,sum=0;for(const e of a){ss+=e*e;sum+=e}const var64=64*(ss/a.length-(sum/a.length)**2);assert(var64>=F.length&&var64<=24*q);
let root=new Map();for(const e of a)root.set(e,(root.get(e)||0)+1);for(let t=0;t<(1<<others.length);t++){let fixed=others.reduce((s,j,i)=>s|(((t>>i)&1)<<j),0),h=new Map();for(let u=0;u<(1<<q);u++){let x=piv.reduce((s,j,i)=>s|(((u>>i)&1)<<j),fixed),e=a[x];h.set(e,(h.get(e)||0)+1)}assert(h.size===root.size);for(const [e,c]of h)assert(c*(1<<others.length)===root.get(e))}
return {q,var64,words:a.length,fibers:1<<others.length}}
let rows=[];for(let n of [6,9,12])for(let j=0;j<5;j++)rows.push(check(gen(n),n));for(let n of [3,6,9,12]){let F=[];for(let i=0;i<n;i+=3)for(let s of [0,3,5,6])F.push([0,1,2].map(j=>(i+j+1)*((s>>j&1)?-1:1)));let r=check(F,n);assert(r.q===n/3);rows.push(r)}
const out={cases:rows.length,words:rows.reduce((s,r)=>s+r.words,0),pivotSlices:rows.reduce((s,r)=>s+r.fibers,0),rows};console.log(JSON.stringify(out,null,2));