function run(corpus){
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
const bits=x=>{let a=[],i=0;while(x){if(x&1n)a.push(i);x>>=1n;i++}return a};
const evaluate=(f,x)=>{let t=0;f.forms.forEach((a,j)=>t|=parity(a&x)<<j);return (f.table>>t)&1};
function solve(q,fs,ids=Array.from({length:q.length},(_,i)=>i),x=0n,i=0){
 if(i===ids.length)return +fs.every(f=>evaluate(f,x));
 const j=ids[i],a=solve(q,fs,ids,x,i+1);
 return q[j]==="E"?(a||solve(q,fs,ids,x|(1n<<BigInt(j)),i+1)):(a&&solve(q,fs,ids,x|(1n<<BigInt(j)),i+1));
}
function reduce(q,fs){
 let blocks=[],owner=[];
 q.forEach((s,j)=>{if(j===0||s!==q[j-1])blocks.push({mask:0n,p:new Map()});owner[j]=blocks.length-1;blocks.at(-1).mask|=1n<<BigInt(j)});
 let nq=[],nb=[],nf=[],parents=[];
 const find=i=>parents[i]===i?i:parents[i]=find(parents[i]);
 const join=(i,j)=>{i=find(i);j=find(j);if(i!==j)parents[j]=i};
 for(const f of fs){
  let forms=[];
  for(const a of f.forms){
   let c=0n;
   for(let b=0;b<blocks.length;b++){
    let {mask,p}=blocks[b],r=a&mask,d=0n;
    while(r){
     let j=bits(r).at(-1),v=p.get(j);
     if(v){r^=v.r;d^=v.c}
     else{let id=nq.length, e=1n<<BigInt(id);nq.push(q[bits(mask)[0]]);nb.push(b);parents.push(id);p.set(j,{r,c:d^e});d=e;break}
    }
    c^=d;
   }
   forms.push(c);
  }
  let support=bits(forms.reduce((a,b)=>a|b,0n));
  for(let i=1;i<support.length;i++)join(support[0],support[i]);
  nf.push({forms,table:f.table,support});
 }
 let groups=new Map(),constant=true;
 for(let i=0;i<nq.length;i++){let r=find(i);if(!groups.has(r))groups.set(r,{ids:[],fs:[]});groups.get(r).ids.push(i)}
 for(const f of nf){if(f.support.length)groups.get(find(f.support[0])).fs.push(f);else constant&&=!!(f.table&1)}
 let width=0,rank=nq.length,value=+constant;
 for(const g of groups.values()){g.ids.sort((a,b)=>nb[a]-nb[b]||a-b);width=Math.max(width,g.ids.length);if(value)value=solve(nq,g.fs,g.ids)}
 return {value,width,rank,groups:groups.size};
}
let seed=0x186a0;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
let random=0,strict=0;
for(let t=0;t<1600;t++){let n=1+rand(9),q=Array.from({length:n},()=>rand(2)?"E":"A"),fs=Array.from({length:1+rand(8)},()=>{let a=1+rand(3);return {forms:Array.from({length:a},()=>BigInt(rand(1<<n))),table:rand(1<<(1<<a))}});let g=reduce(q,fs);assert(g.value===solve(q,fs),"random mismatch "+t);random++;strict+=g.width<g.rank?1:0}
let growth=[];
for(let m of [2,4,8,16,32,64,128]){
 // two blocks; each local component depends on two mixed independent forms,
 // one from each block. In each block use invertible triangular suffix parity.
 let q=Array(m).fill("A").concat(Array(m).fill("E"));
 let fs=Array.from({length:m},(_,i)=>({forms:[((1n<<BigInt(m))-1n)^((1n<<BigInt(i))-1n),(((1n<<BigInt(m))-1n)^((1n<<BigInt(i))-1n))<<BigInt(m)],table:9}));
 let g=reduce(q,fs);assert(g.value===1&&g.width===2&&g.rank===2*m&&g.groups===m,"growth");
 let reverse=reduce(Array(m).fill("E").concat(Array(m).fill("A")),fs);assert(reverse.value===0,"reverse");
 growth.push({m,...g,reverse:reverse.value});
}
let pcm=[];
for(let n of [4,6,8,10,12,24,48,96]){
 let forms=[1n,2n], offsets=[0,0];
 for(let i=2;i<n;i++){forms[i]=forms[i-1]^forms[i-2];offsets[i]=1^offsets[i-1]^offsets[i-2]}
 let count=0;
 for(let x=0n;x<4n;x++){let v=forms.map((f,i)=>parity(f&x)^offsets[i]);if(v.every((_,i)=>v[i]+v[(i+1)%n]+v[(i+2)%n]===1))count++}
 if(n<=12){let c=0;for(let x=0n;x<(1n<<BigInt(n));x++){let v=Array.from({length:n},(_,i)=>Number((x>>BigInt(i))&1n));if(v.every((_,i)=>v[i]+v[(i+1)%n]+v[(i+2)%n]===1))c++}assert(c===count,"pcm")}
 assert(count===(n%3===0?3:0),"period");pcm.push({n,count});
}
let x=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");assert(x,"missing corpus");
let fnv=2166136261;for(let c of x.dimacs)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;assert(fnv.toString(16).padStart(8,"0")===x.checksum_fnv1a32&&8*x.dimacs.length===x.encoded_bits_ascii,"source");
let clauses=x.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
let visits=0;function dpll(cs){visits++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;cs=cs.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]))}let l=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return dpll([...cs,[l]])||dpll([...cs,[-l]])}
assert(!dpll(clauses),"random40 SAT");
 // Unit-coordinate factor cooccurrence: direct sum components without enumerating width 40.
 let par=Array.from({length:x.nvars},(_,i)=>i),f=i=>par[i]===i?i:par[i]=f(par[i]);
 for(let c of clauses)for(let l of c.slice(1))par[f(Math.abs(l)-1)]=f(Math.abs(c[0])-1);
 let hist={};for(let i=0;i<x.nvars;i++){let j=f(i);hist[j]=(hist[j]||0)+1}
 return {random,strict,growth,pcm,random40:{bits:x.encoded_bits_ascii,fnv:x.checksum_fnv1a32,visits,components:Object.values(hist)}};
}
console.log(JSON.stringify(run(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
