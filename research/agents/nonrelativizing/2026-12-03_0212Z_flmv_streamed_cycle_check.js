function check(){
let cases=0,guards=0,peak=0,steps=0; 
function solve(n,F){
 const V=n+F.length,E=[];F.forEach((C,i)=>C.forEach(l=>E.push({v:Math.abs(l)-1,w:n+i,pos:l>0})));
 const dsu=Array.from({length:V},(_,i)=>i),find=x=>{while(dsu[x]!==x)x=dsu[x];return x};
 const adj=Array.from({length:V},()=>[]), cut=[];E.forEach((e,i)=>{let a=find(e.v),b=find(e.w);if(a===b)cut.push(i);else{dsu[a]=b;adj[e.v].push([e.w,i]);adj[e.w].push([e.v,i])}});
 const groups=new Map();for(let i=0;i<V;i++){const a=find(i);if(!groups.has(a))groups.set(a,[]);groups.get(a).push(i)}
 for(const [c,vs] of groups){
  const root=vs[0],cuts=cut.filter(i=>find(E[i].v)===c),par=Array(V).fill(-1),pe=Array(V).fill(-1),children=Array.from({length:V},()=>[]),size=Array(V).fill(1);
  function prep(v,p){par[v]=p;for(const [w,e] of adj[v])if(w!==p){pe[w]=e;prep(w,v);size[v]+=size[w];children[v].push(w)}children[v].sort((a,b)=>size[b]-size[a]||a-b)}
  prep(root,-1);let ok=false;for(let g=0;g<2**cuts.length;g++){guards++;
   const val=new Map(cuts.map((i,j)=>[i,1<<((g>>j)&1)]));
   function combine(v,a,e,mask){if(v<n){let out=0;for(let x=0;x<2;x++)if((a&(1<<x))&&((mask&1)||((mask&2)&&x===Number(E[e].pos))))out|=1<<x;return out}
    let out=0;for(let x=0;x<2;x++)for(let y=0;y<2;y++)if((a&(1<<x))&&(mask&(1<<y)))out|=1<<(x^y);return out}
   function init(v){let a=v<n?3:1;for(const i of cuts)if(E[i].v===v||E[i].w===v)a=combine(v,a,i,val.get(i));return a}
   function finish(v,a){if(v===root)return v<n?Number(a!==0):Number(!!(a&2));let out=0;for(let x=0;x<2;x++){const z=combine(v,a,pe[v],1<<x);if(v<n?z!==0:!!(z&2))out|=1<<x}return out}
   let v=root,a=0,mode=0,res=0,stack=[]; // mode 0: enter, 1: return child, 2: finish
   for(;;){steps++;if(mode===0){if(children[v].length){v=children[v][0];continue}a=init(v);mode=2}
    if(mode===2){res=finish(v,a);if(v===root){if(stack.length)throw Error("stack");break}mode=1}
    if(mode===1){const child=v;v=par[child];const cs=children[v],i=cs.indexOf(child);a=i===0?init(v):stack.pop();a=combine(v,a,pe[child],res);if(i+1<cs.length){stack.push(a);peak=Math.max(peak,stack.length);if(stack.length>Math.floor(Math.log2(vs.length)))throw Error("depth");v=cs[i+1];mode=0}else mode=2}
   }
   if(res){ok=true;break}
  }if(!ok)return false;
 }return true;
}
function brute(n,F){for(let a=0;a<2**n;a++)if(F.every(C=>C.some(l=>((a>>(Math.abs(l)-1))&1)===Number(l>0))))return true;return false}
function test(n,F){cases++;if(solve(n,F)!==brute(n,F))throw Error(JSON.stringify(F))}
const clauses=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>i>>j&1?v:-v));for(let i=0;i<256;i++)test(3,clauses.filter((_,j)=>i>>j&1));
let seed=123456789;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let i=0;i<500;i++){let n=3+rng(5),F=Array.from({length:rng(8)},()=>Array.from({length:3},()=> (rng(n)+1)*(rng(2)?1:-1)));test(n,F)}
for(let j=1;j<=3;j++){const F=[];for(let i=0;i<j;i++)F.push(...clauses.slice(0,7).map(C=>C.map(l=>Math.sign(l)*(Math.abs(l)+3*i))));test(3*j,F)}
return {cases,guards,peak,steps};
}
console.log(JSON.stringify(check()));
