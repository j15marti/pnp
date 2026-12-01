// First-read-before-write acquisition semantics and certified controls.
const assert=(x,m)=>{if(!x)throw Error(m)};
let seed=20261201;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
const A=4,L=6,states=4;
function game(tab,X,bits,D=null){
 let state=0,local=new Map(),reads=new Set(),log=[];
 for(let t=0;t<L;t++){
  let [write,a,v,next0,next1]=tab[state][(bits>>t)&1];
  if(write){local.set(a,v);log.push([a,t,1,v]);state=v?next1:next0}
  else {
   if(!local.has(a)){reads.add(a);if(D!==null&&!D.has(a)){log.push([a,t,2,0]);return {escape:a,log,reads}}}
   let val=local.has(a)?local.get(a):D!==null?D.get(a):(X>>a)&1;
   log.push([a,t,0,val]);state=val?next1:next0;
  }
 }
 return {state,reads,log,escape:null};
}
function sortedCheck(log,D){
 let sorted=log.slice().sort((x,y)=>x[0]-y[0]||x[1]-y[1]);
 let last=-1,known=false,v=0;
 for(let [a,t,kind,b] of sorted){if(a!==last){last=a;known=D.has(a);v=known?D.get(a):0}
  if(kind===1){known=true;v=b}
  else if(kind===0){if(!known||v!==b)return false}
  else if(kind===2){if(known||t!==log[log.length-1][1])return false}
  else return false;
 }return true;
}
let cases=0,branches=0,sortChecks=0,probes=0,capTests=0;
for(let trial=0;trial<64;trial++){
 let tab=Array.from({length:states},()=>Array.from({length:2},()=>[rnd(2),rnd(A),rnd(2),rnd(states),rnd(states)]));
 for(let X=0;X<2**A;X++){
  let expected=new Set(),ref=[];
  for(let b=0;b<2**L;b++){let z=game(tab,X,b);ref.push(z);for(let a of z.reads)expected.add(a);branches++}
  function acquire(cap){let D=new Map();
   for(;;){let esc=[];for(let b=0;b<2**L;b++){let z=game(tab,0,b,D);assert(sortedCheck(z.log,D),"sorted trace");sortChecks++;if(z.escape!==null)esc.push(z.escape)}
    if(!esc.length)return D;
    if(D.size===cap)return null;
    // choose least reachable escaping address, equivalent to prefix-bit queries
    let a=Math.min(...esc);assert(expected.has(a),"spurious read");D.set(a,(X>>a)&1);probes++;
   }
  }
  let D=acquire(A);assert(D.size===expected.size&&[...expected].every(a=>D.has(a)),"union");
  for(let b=0;b<2**L;b++){let z=game(tab,0,b,D);assert(z.escape===null&&z.state===ref[b].state,"state mismatch")}
  if(expected.size){assert(acquire(expected.size-1)===null,"undersized cap");capTests++}
  cases++;
 }
}
// Cyclic triple prism (n=6: 3 satisfying assignments); n=4 occupancy UNSAT.
// Each history writes all chosen variables before any clause read; R_initial=0.
let prisms=[];
for(let n of [4,6,12]){let count=0,checks=0;
 for(let mask=0;mask<2**n;mask++){
  let log=[];for(let i=0;i<n;i++)log.push([i,i,1,(mask>>i)&1]);
  let ok=true;for(let j=0;j<n;j++){let sum=0;for(let i of [(j+n-1)%n,j,(j+1)%n]){let v=(mask>>i)&1;sum+=v;log.push([i,log.length,0,v])}if(sum!==1)ok=false}
  assert(sortedCheck(log,new Map()),"prism trace");checks++;if(ok)count++;
 }assert(count===(n%3===0?3:0),"prism count");prisms.push({n,count,checks,Rinitial:0,rawReadUnion:n})
}
console.log(JSON.stringify({cases,branches,sortChecks,probes,capTests,prisms}));
