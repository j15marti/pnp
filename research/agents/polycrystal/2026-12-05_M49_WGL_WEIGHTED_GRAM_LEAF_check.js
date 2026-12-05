function checker(){
let seed=4915040;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
function mul(a,b,k,poly){let t=0;while(b){if(b&1)t^=a;b>>=1;a<<=1;if(a&(1<<k))a^=poly;}return t}
function parity(x){let p=0;while(x){p^=x&1;x>>=1}return p}
let biasChecks=0,treeChecks=0,gramChecks=0,mixtureChecks=0,parameterChecks=0;
function assert(x,msg){if(!x)throw Error(msg)}
for(const [k,poly] of [[2,7],[3,11],[4,19],[5,37]]){
const Q=1<<k,F=Q*Q,D=Math.min(Q-1,6),M=1<<D;
const chars=Array.from({length:M},(_,y)=>Array.from({length:F},(_,z)=>{
let v=z%Q,u=Math.floor(z/Q),p=0;for(let i=D-1;i>=0;i--)p=mul(p,v,k,poly)^((y>>i)&1);return parity(u&p)?-1:1;
}));
let roots=0;for(let y=1;y<M;y++){const sum=chars[y].reduce((a,b)=>a+b,0);assert(sum%Q===0&&sum>=0&&sum<=Q*(D-1),"bias");roots=Math.max(roots,sum/Q);biasChecks++}
for(let trial=0;trial<100;trial++){
const targets=Array.from({length:M},(_,i)=>i).filter(()=>rnd(4)!==0);if(!targets.length)targets.push(0);
const A=trial%3,C=A+1+trial%3,R=1<<A;
function build(domain,depth,out,leaves){
 if(!domain.length||depth===C||rnd(6)===0){
  let signs=domain.map(()=>rnd(2)?1:-1);
  let scores=targets.map(y=>domain.reduce((s,q,i)=>s+signs[i]*chars[y][q],0));
  if(domain.length){let lhs=scores.reduce((s,x)=>s+x*x,0)*Q;let rhs=F*domain.length*(Q+(targets.length-1)*roots);assert(lhs<=rhs,"leaf Gram");gramChecks++;leaves.count++}
  return scores;
 }
 if(out<A&&rnd(2)===0){
  let left=[],right=[];for(let q of domain)(rnd(2)?left:right).push(q);
  const a=build(left,depth+1,out+1,leaves),b=build(right,depth+1,out+1,leaves);return a.map((x,i)=>x+b[i]);
 }
 const a=build(domain,depth+1,out,leaves),b=build(domain,depth+1,out,leaves);return a.map((x,i)=>Math.max(x,b[i]));
}
let tapes=[];for(let t=0;t<3;t++){let leaves={count:0};const a=build(Array.from({length:F},(_,i)=>i),0,0,leaves);let sum=a.reduce((s,x)=>s+x*x,0);assert(leaves.count<=1<<C,"leaf bound");assert(sum*Q<=F*F*(leaves.count*Q+roots*R*targets.length),"tree bound");treeChecks++;tapes.push(a)}
let sum=targets.reduce((s,_,i)=>s+(tapes[0][i]+tapes[1][i]+tapes[2][i])**2,0);assert(sum*Q<=9*F*F*((1<<C)*Q+roots*R*targets.length),"mixture bound");mixtureChecks++;
}
}
for(let D=8;D<2048;D+=7)for(let A=0;A<10;A++){
 const eta=1/D,k=Math.ceil(Math.log2(2*D*2**A/(eta*eta))),h=Math.ceil(Math.log2(D+1))+Math.ceil(Math.log2(1/(eta*eta)))+3;
 assert((D-1)/2**k*2**A<=eta*eta/2,"coherence parameter");
 assert((D+1)*2**(1-h)/(eta*eta)<=.25,"union budget");parameterChecks++;
}
return {biasChecks,treeChecks,gramChecks,mixtureChecks,parameterChecks};
}
console.log(JSON.stringify(checker()));
