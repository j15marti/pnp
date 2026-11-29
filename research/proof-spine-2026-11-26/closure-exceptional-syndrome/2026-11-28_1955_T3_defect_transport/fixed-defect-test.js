const test=function test(){
let seed=1955,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},count={instances:0,words:0,consistent:0,satWords:0,zeroNullity:0,positiveNullity:0,geXors:0,kernelCandidates:0,originalChecks:0};
let cases=[];
for(let n of [3,4,5,6,8,10])for(let rep=0;rep<8;rep++){
let m=rep%2?Math.min(n+1,8):Math.min(n-1,8),C=[];for(let j=0;j<m;j++){let row=new Set;while(row.size<3)row.add(1+rand(n));C.push([...row].map(v=>rand(2)?v:-v))}
let A=C.map(c=>c.reduce((z,l)=>z^(1<<(Math.abs(l)-1)),0)),c=C.map(row=>1^(row.filter(l=>l<0).length&1));
const k=(row,x)=>row.reduce((s,l)=>s+Number(Boolean((x>>(Math.abs(l)-1))&1)===(l>0)),0),def=x=>C.reduce((z,row,j)=>z|((1^(k(row,x)&1))<<j),0),sat=x=>C.every(row=>k(row,x)>0),brute=new Map();for(let x=0;x<1<<n;x++){let d=def(x);if(sat(x))brute.set(d,true);else if(!brute.has(d))brute.set(d,false)}
let stats={n,m,clauses:C,consistent:0,satWords:0,rank:null};count.instances++;
for(let d=0;d<1<<m;d++){count.words++;let B=new Map,ok=true;for(let i=0;i<m;i++){let a=A[i],b=c[i]^((d>>i)&1);while(a){let p=31-Math.clz32(a);if(!B.has(p)){B.set(p,[a,b]);break}let q=B.get(p);a^=q[0];b^=q[1];count.geXors++}if(!a&&b){ok=false;break}}if(ok!==brute.has(d))throw Error("consistency");if(!ok)continue;stats.rank=B.size;stats.consistent++;count.consistent++;let free=Array.from({length:n},(_,i)=>i).filter(i=>!B.has(i)),piv=[...B.keys()].sort((a,b)=>a-b),witness=null;for(let word=0;word<1<<free.length;word++){count.kernelCandidates++;let x=free.reduce((z,v,i)=>z|(((word>>i)&1)<<v),0);for(let p of piv){let [a,b]=B.get(p),v=a&x,par=0;while(v){v&=v-1;par^=1}if(par^b)x|=1<<p}let accept=true;for(let j=0;j<m;j++)if((d>>j)&1){let [a,b]=C[j];const lit=l=>Boolean((x>>(Math.abs(l)-1))&1)===(l>0);if(!lit(a)&&!lit(b)){accept=false;break}}if(accept){witness=x;break}}
if((witness!==null)!==brute.get(d))throw Error("decision");if(witness!==null){count.originalChecks+=m;if(def(witness)!==d||!sat(witness))throw Error("witness");stats.satWords++;count.satWords++}}
if(stats.rank===n)count.zeroNullity++;else count.positiveNullity++;cases.push(stats)}
return {count,cases};
};
console.log(JSON.stringify(test()));
